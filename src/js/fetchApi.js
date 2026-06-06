export const fetchApi = async (api, options = {}) => {
  const response = await fetch(api, options);
  const result = await response.json();
  return result;
}