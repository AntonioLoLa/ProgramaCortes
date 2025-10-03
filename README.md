# MAFAC – Herramienta de corte

Esta es una herramienta web desarrollada para **MAFAC**, con el propósito de optimizar el uso de barras de material mediante cortes eficientes.

## Funcionalidad

- Permite ingresar múltiples medidas de corte con sus cantidades.
- Ordena automáticamente los cortes de mayor a menor para mejorar la eficiencia.
- Calcula la cantidad mínima de barras necesarias para realizar todos los cortes.
- Muestra advertencias si:
  - Algún sobrante es menor o igual a 10 mm (posible pérdida por tolerancia).
  - La suma total de cortes coincide exactamente con la longitud de una barra (riesgo de fallar por el corte real).

## Seguridad

- Acceso protegido por login.
- Las credenciales se validan mediante un sistema hash + JWT.
- Rutas como `/cutting` están protegidas mediante middleware.

## Tecnologías usadas

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **JWT** para autenticación
- **Crypto** para hashear contraseñas

## Cómo usar

1. Iniciar sesión con las credenciales proporcionadas.
2. Introducir cuántas medidas de corte se quieren.
3. Ingresar longitud y cantidad para cada medida.
4. Presionar **Calcular** para obtener el número de barras necesarias.

---

© MAFAC | Desarrollado por Antonio Lozano Larrubia 
