# Sertxito

Web personal de Sergio Hierro, construida con Next.js App Router, React y TypeScript. Incluye perfil, proyectos, sesiones, comunidades y artículos.

## Requisitos

- Node.js 24
- npm

## Desarrollo

```powershell
npm ci
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`.

La cabecera permanece visible al desplazarse en todas las páginas, con navegación y redes sociales. Su altura se mide automáticamente para que los enlaces a secciones y el salto al contenido no queden ocultos.

## Validación

```powershell
npm test
npm run test:http
npm run lint
npm run typecheck
npm run build
```

Las páginas se encuentran en `app/`, los datos compartidos en `lib/`, los artículos en `content/publications/` y los recursos estáticos en `public/`.
