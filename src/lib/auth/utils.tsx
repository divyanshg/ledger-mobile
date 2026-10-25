export type TokenType = {
  access: string;
  refresh: string;
  expiresAt: number;
};

// export const getToken = () => getItem<TokenType>(TOKEN);
// export const removeToken = () => removeItem(TOKEN);
// export const setToken = (value: TokenType) => setItem<TokenType>(TOKEN, value);
