import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

/**
 * Creates a new candidate in the system.
 * @param {FormData} formData - FormData with candidate fields and CV file
 * @returns {Promise<Object>} Created candidate with its id
 */
export async function addCandidate(formData) {
  const response = await axios.post(`${API_BASE_URL}/api/candidates`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
}
