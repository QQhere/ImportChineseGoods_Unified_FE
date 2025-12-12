import { App } from 'antd';

/**
 * Custom hook để sử dụng notification từ Ant Design App context
 * Giải quyết warning: "Static function can not consume context like dynamic theme"
 *
 * @returns {{ notification: NotificationInstance, message: MessageInstance, modal: ModalStaticFunctions }}
 */
export const useNotification = () => {
  const { notification, message, modal } = App.useApp();
  return { notification, message, modal };
};

export default useNotification;
