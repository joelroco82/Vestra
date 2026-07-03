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

/** Nombres de íconos (core/icons.js), no emoji — mantiene la identidad visual de VESTRA. */
export const CATEGORY_ICONS = {
  'Salario': 'briefcase', 'Honorarios': 'file-text', 'Ventas': 'shopping-bag', 'Dividendos': 'trending-up',
  'Rendimientos': 'bar-chart-3', 'Regalos': 'gift', 'Otros ingresos': 'sparkles',
  'Mercado': 'shopping-cart', 'Restaurante': 'utensils', 'Café': 'coffee', 'Domicilios': 'bike',
  'Gasolina': 'fuel', 'Peajes': 'milestone', 'Uber': 'car', 'Bus': 'bus',
  'Arriendo': 'home', 'Hipoteca': 'landmark', 'Agua': 'droplet', 'Luz': 'zap', 'Internet': 'wifi',
  'Salud': 'heart-pulse', 'Entretenimiento': 'clapperboard', 'Educación': 'graduation-cap', 'Otros gastos': 'receipt'
};
