import axios from 'axios';

// Configuration constants
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const UPLOAD_TIMEOUT = 30000; // 30 seconds

const uploadImageToCloudinary = async (file) => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  // Validate environment variables
  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary configuration is missing. Please check environment variables.');
  }

  // Validate file exists
  if (!file) {
    throw new Error('No file provided');
  }

  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    const maxSizeMB = (MAX_FILE_SIZE / (1024 * 1024)).toFixed(1);
    throw new Error(`File size exceeds ${maxSizeMB}MB limit`);
  }

  // Validate file type
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    const allowedTypesStr = ALLOWED_FILE_TYPES.map((type) => type.split('/')[1])
      .join(', ')
      .toUpperCase();
    throw new Error(`Invalid file type. Only ${allowedTypesStr} files are allowed`);
  }

  const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  try {
    const response = await axios.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: UPLOAD_TIMEOUT,
    });

    const result = response.data;

    if (result.secure_url) {
      return {
        success: true,
        url: result.secure_url,
      };
    } else {
      throw new Error('Image upload failed: no secure URL found');
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('Error uploading image: ', error);
    }

    // Return error with message
    throw new Error(
      error.response?.data?.error?.message || error.message || 'Failed to upload image'
    );
  }
};

export default uploadImageToCloudinary;
