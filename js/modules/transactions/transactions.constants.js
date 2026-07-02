/**
 * modules/transactions/transactions.constants.js
 */
export const INCOME_CATEGORIES = [
  'Salario', 'Honorarios', 'Ventas', 'Dividendos', 'Rendimientos', 'Regalos', 'Otros ingresos'
];

export const EXPENSE_CATEGORIES = {
  'Alimentación': ['Mercado', 'Restaurante', 'Café', 'Domicilios'],
  'Transporte': ['Gasolina', 'Peajes', 'Uber', 'Bus'],
  'Vivienda': ['Arriendo', 'Hipoteca', 'Agua', 'Luz', 'Internet'],
  'Salud': ['Salud'],
  'Entretenimiento': ['Entretenimiento'],
  'Educación': ['Educación'],
  'Otros': ['Otros gastos']
};

export const CATEGORY_ICONS = {
  'Salario': '💼', 'Honorarios': '📄', 'Ventas': '🛍️', 'Dividendos': '📈',
  'Rendimientos': '💹', 'Regalos': '🎁', 'Otros ingresos': '✨',
  'Mercado': '🛒', 'Restaurante': '🍽️', 'Café': '☕', 'Domicilios': '🛵',
  'Gasolina': '⛽', 'Peajes': '🛣️', 'Uber': '🚗', 'Bus': '🚌',
  'Arriendo': '🏠', 'Hipoteca': '🏦', 'Agua': '💧', 'Luz': '💡', 'Internet': '📶',
  'Salud': '🩺', 'Entretenimiento': '🎬', 'Educación': '📚', 'Otros gastos': '🧾'
};
