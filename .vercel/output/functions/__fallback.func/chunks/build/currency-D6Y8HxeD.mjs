function formatCLP(amount) {
  const numeric = typeof amount === "number" ? amount : Number(amount);
  if (isNaN(numeric) || amount === null || amount === void 0) {
    return "$0";
  }
  const cleanInteger = Math.max(0, Math.round(numeric));
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  }).format(cleanInteger);
}

export { formatCLP as f };
//# sourceMappingURL=currency-D6Y8HxeD.mjs.map
