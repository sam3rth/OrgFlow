const avatarColors = [
  '#6c63ff',
  '#ff4757',
  '#2ed573',
  '#ffa502',
  '#1e90ff',
  '#ff6b81',
  '#a29bfe',
  '#00cec9',
  '#fd79a8',
  '#e17055',
];

const getRandomAvatarColor = () => {
  return avatarColors[Math.floor(Math.random() * avatarColors.length)];
};

module.exports = { getRandomAvatarColor, avatarColors };