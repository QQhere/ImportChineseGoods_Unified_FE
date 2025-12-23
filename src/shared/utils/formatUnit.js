export const formatUnit = {
  moneyVN: (amount) => {
    return parseFloat(amount).toLocaleString('vi-VN', {
      style: 'currency',
      currency: 'VND',
      maximumFractionDigits: 0,
    });
  },
  moneyTQ: (amount) => {
    return parseFloat(amount).toLocaleString('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  },
  weight: (weight) => {
    return parseFloat(weight).toLocaleString('en-US', {
      style: 'unit',
      unit: 'kilogram',
      unitDisplay: 'short',
      minimumFractionDigits: 0,
      maximumFractionDigits: 3,
    });
  },
  weightFee: (weightFee) => {
    return `${parseFloat(weightFee).toLocaleString('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}/kg`;
  },
  percent: (percent) => {
    return `${parseFloat(percent).toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}%`;
  },
  number: (number) => {
    return parseFloat(number).toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  },
};
