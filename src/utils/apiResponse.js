/**
 * Standardized response shape used across EVERY endpoint.
 * Both web and mobile clients can rely on this exact structure —
 * this consistency matters a lot once you have multiple client apps
 * that can't all be hot-fixed at the same time.
 */

export const success = (res, data = null, message = '', status = 200) => {
  return res.status(status).json({
    success: true,
    message,
    data,
  })
}

export const error = (res, message = 'Something went wrong', status = 400, errors = null) => {
  return res.status(status).json({
    success: false,
    message,
    errors,
  })
}

/**
 * Wraps paginated list responses consistently.
 */
export const paginated = (res, items, page, limit, total, message = '') => {
  return res.status(200).json({
    success: true,
    message,
    data: items,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / limit),
    },
  })
}
