# Reglas del Proyecto y Guía para Agentes — GymProgress

## 1. Contexto del Proyecto
- **Nombre:** GymProgress
- **Objetivo actual:** Rescate, actualización de dependencias y evolución a la Versión 2.0 de una aplicación móvil de seguimiento de entrenamientos de gimnasio desarrollada originalmente hace varios meses.
- **Idioma de comunicación:** Responde siempre en español (comentarios en código y nombres de variables/componentes en inglés estándar).

---

## 2. Stack Tecnológico y Entorno
- **Framework:** React Native + Expo (compatible con Expo Go y EAS Build para generación de APK Android).
- **Lenguaje:** JavaScript / TypeScript (mantener compatibilidad con los archivos `.js`/`.jsx` existentes; si se migra o crean módulos nuevos en `.ts`/`.tsx`, asegurar tipado limpio sin romper imports antiguos).
- **Persistencia local:** `@react-native-async-storage/async-storage`.
- **Visualización de datos:** `react-native-chart-kit` (junto con `react-native-svg`).
- **Entorno local:** Windows (PowerShell / Git Bash), Node.js v20.x.

---

## 3. Reglas Críticas de Rescate y Compatibilidad (NO VIOLAR)
1. **Protección de datos locales (`AsyncStorage`):**
   - Nunca cambies las llaves (*keys*) existentes en `AsyncStorage` ni alteres la estructura de los objetos guardados sin antes crear una función de migración segura o un respaldo. Los datos históricos de rutinas y pesos del usuario deben preservarse intactos.
2. **Gestión cuidadosa de dependencias en Expo:**
   - Para instalar o actualizar paquetes del ecosistema Expo, usa **siempre** `npx expo install <paquete>` en lugar de `npm install` directo, para garantizar versiones compatibles con el SDK actual.
   - No introduzcas librerías que requieran código nativo personalizado (*bare workflow*) si rompen la compatibilidad con Expo Go o EAS Build estándar.
   - Antes de hacer actualizaciones masivas de SDK, ejecuta `npx expo-doctor` y reporta el diagnóstico.
3. **Respeto a la arquitectura existente:**
   - Antes de refactorizar carpetas o mover archivos, audita el árbol actual (`App.js`, `/src`, componentes, servicios y navegación) y presenta un plan en un *Artifact*.

---

## 4. Roadmap de Evolución (GymProgress V2.0)
Al implementar mejoras nuevas (solo después de que la base actual compile sin errores), alinea el diseño con estas 6 épicas planificadas:
1. **Estandarización de Modo Oscuro Global:** Paleta oscura consistente, alto contraste y legibilidad en gimnasio.
2. **Rediseño de UI de Tarjetas de Ejercicios:** Jerarquía visual clara para series, repeticiones, peso máximo y descanso.
3. **Gráficas Dinámicas (`react-native-chart-kit`):** Filtros por ejercicio, rango de fechas y progreso de fuerza/volumen sin desbordamientos de pantalla.
4. **Plantillas y Constructor de Rutinas:** Creación y reutilización rápida de rutinas por día o grupo muscular.
5. **Navegación tipo Drawer:** Menú lateral limpio y accesible entre secciones principales.
6. **Onboarding y Saludo Personalizado:** Pantalla inicial ligera para registrar el nombre del usuario y personalizar la pantalla principal.

---

## 5. Flujo de Trabajo Obligatorio para los Agentes
1. **Planifica antes de editar:** Para cualquier tarea que toque más de 2 archivos o actualice dependencias, genera primero un *Artifact* (`plan_implementacion.md` o `diagnostico.md`) y espera confirmación.
2. **Cambios atómicos:** Divide las tareas en pasos pequeños y verificables (1: Diagnóstico -> 2: Reparación de dependencias/compilación -> 3: Refactoring/Nuevas features).
3. **Verificación activa:** Después de modificar código o instalar paquetes, verifica en la terminal que Metro Bundler arranque limpio (`npx expo start`) y revisa si hay advertencias de componentes obsoletos.
4. **Control de versiones:** No ejecutes `git push --force`, `git reset --hard` ni borres ramas o archivos de configuración (`eas.json`, `app.json`) sin autorización explícita.

---

## 6. Estándares de Código y UI
- **Componentes:** Usa componentes funcionales de React con Hooks (`useState`, `useEffect`, `useMemo`, `useCallback`).
- **Separación de responsabilidades:** Mantén las llamadas a `AsyncStorage` encapsuladas en servicios o hooks personalizados (ej. `/src/services/storageService.js` o `/src/hooks/useWorkouts.js`), nunca mezcladas directamente dentro de los componentes visuales.
- **Estilos:** Usa `StyleSheet.create` con un archivo centralizado de colores/tema (`theme.js`) para facilitar el modo oscuro global.
- **Manejo de errores:** Envuelve toda lectura/escritura de `AsyncStorage` y renderizado de gráficas (especialmente cuando no hay datos aún o hay un solo registro) en bloques `try/catch` y validaciones para evitar pantallas rojas (*crashes* por `NaN` o `Infinity` en `react-native-chart-kit`).