import { APP_RESOURCE } from '@shared/constants/AppResource';
import axios from '@/shared/api/axiosCustomize';

export const productApi = {
  createProduct: (data) => {
    const apiUrl = '/product/new';
    const { name, shop, quantity, price, description, link, image_url, note } = data;

    if (!name || !shop || !quantity || !price || !description || !link) {
      return APP_RESOURCE.invalidMessage;
    }
    return axios.post(apiUrl, data);
  },

  getProducts: () => {
    const apiUrl = '/product/';
    return axios.get(apiUrl);
  },

  updateProduct: async (product) => {
    const apiUrl = `/product/${product.id}`;
    return axios.patch(apiUrl, product);
  },

  deleteProduct: async (product) => {
    const apiUrl = `/product/${product.id}`;
    return axios.delete(apiUrl);
  },
};
