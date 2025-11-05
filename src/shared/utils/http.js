/**
 * HTTP utility functions
 */

/**
 * Parse JSON response
 * @param {Response} response - Fetch response
 * @returns {Promise<*>} Parsed JSON data
 */
export const parseJSON = async (response) => {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch (error) {
    console.error('Error parsing JSON:', error)
    return null
  }
}

/**
 * Check if response is successful
 * @param {Response} response - Fetch response
 * @returns {boolean} True if response is successful
 */
export const isSuccessResponse = (response) => {
  return response.ok && response.status >= 200 && response.status < 300
}

/**
 * Handle API error
 * @param {Response} response - Fetch response
 * @returns {Promise<Error>} Error object
 */
export const handleApiError = async (response) => {
  const errorData = await parseJSON(response)
  const error = new Error(errorData?.message || `HTTP ${response.status}: ${response.statusText}`)
  error.status = response.status
  error.data = errorData
  return error
}

