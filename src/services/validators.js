/**
 * Checks if a number is prime.
 * Used for Story Point validation as per requirement.
 * @param {number} num - The number to check.
 * @returns {boolean} - True if prime, false otherwise.
 */
export const isPrime = (num) => {
  if (num <= 1) return false;
  if (num <= 3) return true;

  if (num % 2 === 0 || num % 3 === 0) return false;

  for (let i = 5; i * i <= num; i = i + 6) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
  }

  return true;
};
