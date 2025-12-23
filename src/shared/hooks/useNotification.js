import { App } from 'antd';

export const useNotification = () => {
  const { notification, message, modal } = App.useApp();
  return { notification, message, modal };
};

export default useNotification;
