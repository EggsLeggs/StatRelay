export const constructUrl = (
  base_url: string,
  path: string,
  bot_id: string
) => {
  return `${base_url}${path.replace(":bot_id", bot_id)}`;
};
