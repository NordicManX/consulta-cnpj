/**
 * Remove qualquer caractere não numérico de uma string de CNPJ.
 */
export function cleanCnpj(value: string): string {
  return value.replace(/\D/g, "");
}

/**
 * Valida se um CNPJ é matematicamente válido segundo os dígitos verificadores (Módulo 11).
 */
export function isValidCnpj(value: string): boolean {
  const digits = cleanCnpj(value);

  if (digits.length !== 14) {
    return false;
  }

  // Rejeita sequências repetidas conhecidas como 00000000000000, 11111111111111, etc.
  if (/^(\d)\1{13}$/.test(digits)) {
    return false;
  }

  const calcDigit = (base: string, weights: number[]): number => {
    let sum = 0;
    for (let i = 0; i < weights.length; i++) {
      sum += Number(base[i]) * weights[i];
    }
    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };

  const firstWeights = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const secondWeights = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  const firstDigit = calcDigit(digits.slice(0, 12), firstWeights);
  if (firstDigit !== Number(digits[12])) {
    return false;
  }

  const secondDigit = calcDigit(digits.slice(0, 13), secondWeights);
  return secondDigit === Number(digits[13]);
}
