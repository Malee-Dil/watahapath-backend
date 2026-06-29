import Product from '../models/Product.js'
import { success, error, paginated } from '../utils/apiResponse.js'
import { uploadImageToCloudinary, deleteImageFromCloudinary } from '../utils/imageUpload.js'

const CATEGORY_META = [
  { id: 'exprayAthu', labelSi: 'එක්ස්ප්‍රේ අත්ත' },
  { id: 'normalAthu', labelSi: 'සාමාන්‍ය අත්ත' },
  { id: 'rendaAthu', labelSi: 'රේන්දා අත්ත' },
  { id: 'thalakolaAthu', labelSi: 'තළකොළ අත්ත' },
  { id: 'ribbonAthu', labelSi: 'රිබන් අත්ත' },
]

export const getCategories = async (req, res, next) => {
  try {
    const counts = await Product.aggregate([
      { $match: { visible: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ])
    const countMap = counts.reduce((acc, c) => { acc[c._id] = c.count; return acc }, {})
    const categories = CATEGORY_META.map((c) => ({ ...c, productCount: countMap[c.id] || 0 }))
    return success(res, categories)
  } catch (err) {
    next(err)
  }
}

export const getProducts = async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 20, sort } = req.query
    const filter = req.user?.role === 'admin' ? {} : { visible: true }
    if (category) filter.category = category
    if (search) filter.$text = { $search: search }

    let query = Product.find(filter).populate('producer', 'name')
    if (sort === 'price_asc') query = query.sort({ price: 1 })
    else if (sort === 'price_desc') query = query.sort({ price: -1 })
    else query = query.sort({ createdAt: -1 })

    const skip = (Number(page) - 1) * Number(limit)
    const [products, total] = await Promise.all([
      query.skip(skip).limit(Number(limit)),
      Product.countDocuments(filter),
    ])

    return paginated(res, products, page, limit, total)
  } catch (err) {
    next(err)
  }
}

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('producer', 'name phone')
    if (!product) return error(res, 'නිෂ්පාදනය හමු නොවීය', 404)
    return success(res, product)
  } catch (err) {
    next(err)
  }
}

export const getProductsByProducer = async (req, res, next) => {
  try {
    const products = await Product.find({ producer: req.params.producerId, visible: true }).sort({ createdAt: -1 })
    return success(res, products)
  } catch (err) {
    next(err)
  }
}

export const getMyProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ producer: req.user._id }).sort({ createdAt: -1 })
    return success(res, products)
  } catch (err) {
    next(err)
  }
}

export const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, stock,imageUrl: bodyImageUrl } = req.body

    let imageUrl = null
    let imagePublicId = null

    if (req.file) {
      const uploaded = await uploadImageToCloudinary(req.file.buffer)
      imageUrl = uploaded.url
      imagePublicId = uploaded.publicId
    } else if (bodyImageUrl) {
      imageUrl = bodyImageUrl
    }

    const product = await Product.create({
      name, description, price, category, stock,
      imageUrl, imagePublicId, producer: req.user._id,
    })

    return success(res, product, 'නිෂ්පාදනය සාර්ථකව එකතු කළා', 201)
  } catch (err) {
    next(err)
  }
}

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return error(res, 'නිෂ්පාදනය හමු නොවීය', 404)

    const isOwner = product.producer.toString() === req.user._id.toString()
    const isAdmin = req.user.role === 'admin'
    if (!isOwner && !isAdmin) return error(res, 'ඔබට මෙම නිෂ්පාදනය සංස්කරණය කිරීමට අවසර නැත', 403)

    const { name, description, price, category, stock, visible, imageUrl: bodyImageUrl } = req.body

    if (name !== undefined) product.name = name
    if (description !== undefined) product.description = description
    if (price !== undefined) product.price = price
    if (category !== undefined) product.category = category
    if (stock !== undefined) product.stock = stock
    if (visible !== undefined && isAdmin) product.visible = visible

    if (req.file) {
      const oldPublicId = product.imagePublicId
      const uploaded = await uploadImageToCloudinary(req.file.buffer)
      product.imageUrl = uploaded.url
      product.imagePublicId = uploaded.publicId
      await deleteImageFromCloudinary(oldPublicId)
    } else if (bodyImageUrl !== undefined && bodyImageUrl !== product.imageUrl) {
      if (product.imagePublicId) {
        await deleteImageFromCloudinary(product.imagePublicId)
        product.imagePublicId = null
      }
      product.imageUrl = bodyImageUrl
    }
    await product.save()
    return success(res, product, 'නිෂ්පාදනය යාවත්කාලීන කළා')
  } catch (err) {
    next(err)
  }
}

export const uploadProductImage = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return error(res, 'නිෂ්පාදනය හමු නොවීය', 404)

    const isOwner = product.producer.toString() === req.user._id.toString()
    const isAdmin = req.user.role === 'admin'
    if (!isOwner && !isAdmin) return error(res, 'ඔබට මෙම නිෂ්පාදනය සංස්කරණය කිරීමට අවසර නැත', 403)
    if (!req.file) return error(res, 'රූපයක් අවශ්‍යයි', 400)

    const oldPublicId = product.imagePublicId
    const uploaded = await uploadImageToCloudinary(req.file.buffer)
    product.imageUrl = uploaded.url
    product.imagePublicId = uploaded.publicId
    await product.save()
    await deleteImageFromCloudinary(oldPublicId)

    return success(res, product, 'රූපය යාවත්කාලීන කළා')
  } catch (err) {
    next(err)
  }
}

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return error(res, 'නිෂ්පාදනය හමු නොවීය', 404)

    const isOwner = product.producer.toString() === req.user._id.toString()
    const isAdmin = req.user.role === 'admin'
    if (!isOwner && !isAdmin) return error(res, 'ඔබට මෙම නිෂ්පාදනය මැකීමට අවසර නැත', 403)

    await deleteImageFromCloudinary(product.imagePublicId)
    await product.deleteOne()

    return success(res, null, 'නිෂ්පාදනය මකා දමන ලදී')
  } catch (err) {
    next(err)
  }
}

export const toggleProductVisibility = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) return error(res, 'නිෂ්පාදනය හමු නොවීය', 404)

    product.visible = !product.visible
    await product.save()

    return success(res, product, product.visible ? 'දෘශ්‍යමාන කළා' : 'සඟවන ලදී')
  } catch (err) {
    next(err)
  }
}