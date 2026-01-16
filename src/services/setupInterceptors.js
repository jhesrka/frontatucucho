export function setupInterceptors(axiosInstance, handleExpiredToken, userType) {
  axiosInstance.interceptors.response.use(
    (res) => res,
    (error) => {
      const status = error.response?.status;

      if (status === 401) {
        handleExpiredToken(userType);
      }

      return Promise.reject(error);
    }
  );
}
