import{f as s}from"./Cxs1EvPF.js";function o(e){if(!e)return"";const t=e.replace(/\D/g,"");return t.startsWith("569")&&t.length===11?t:t.startsWith("9")&&t.length===9?`56${t}`:t.length===8?`569${t}`:t.startsWith("56")&&t.length===10?`569${t.slice(2)}`:t}function u(e){const t=Math.max(1,Math.floor(e.quantity)),r=s(e.unitPrice),i=s(e.unitPrice*t);let n=`¡Hola, Cocholatte! 🍰

`;return n+=`Me gustaría realizar el siguiente pedido:

`,n+=`Producto: ${e.productName}
`,n+=`Cantidad: ${t}
`,n+=`Precio unitario: ${r}
`,n+=`Total referencial: ${i}
`,e.notes&&e.notes.trim().length>0&&(n+=`
Observaciones: ${e.notes.trim()}
`),n+=`
¿Tienen disponibilidad?`,n}function c(e,t){const r=o(e);if(!r)return"";const i=encodeURIComponent(t);return`https://wa.me/${r}?text=${i}`}export{u as b,c as g};
