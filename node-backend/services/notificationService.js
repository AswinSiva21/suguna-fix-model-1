const { sendSMS } = require('./twilioService');

const sendOrderConfirmation = async (order, userPhone) => {
  const message = `Order #${order.id} confirmed! Total: ₹${order.total_amount}. We'll deliver to: ${order.delivery_address}. Track your order in the app. - Suguna Appliances`;
  return await sendSMS(userPhone, message);
};

const sendServiceConfirmation = async (service, userPhone) => {
  const message = `Service Request #${service.id} received! Service: ${service.service_type} for ${service.appliance_type}. We'll contact you soon. - Suguna Appliances`;
  return await sendSMS(userPhone, message);
};

const sendOrderStatusUpdate = async (order, userPhone, newStatus) => {
  const message = `Order #${order.id} status updated to: ${newStatus}. Check the app for details. - Suguna Appliances`;
  return await sendSMS(userPhone, message);
};

const sendServiceStatusUpdate = async (service, userPhone, newStatus) => {
  const message = `Service Request #${service.id} status: ${newStatus}. - Suguna Appliances`;
  return await sendSMS(userPhone, message);
};

module.exports = {
  sendOrderConfirmation,
  sendServiceConfirmation,
  sendOrderStatusUpdate,
  sendServiceStatusUpdate
};
