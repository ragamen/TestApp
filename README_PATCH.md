Parche para @react-native-documents/picker

Qué hace:
- Proporciona un parche local (para usar con patch-package) que reemplaza el uso de GuardedResultAsyncTask por AsyncTask en los módulos Android del picker. Esto evita compilaciones fallidas en entornos con toolchains/AGP que no contienen GuardedResultAsyncTask.

Cómo usar:
1. Instala dependencias: npm install o yarn
2. patch-package se ejecutará automáticamente si el script postinstall está configurado (ya agregado).
3. Si necesitas regenerar/editar el parche: instala el paquete, copia los cambios en node_modules y ejecuta: npx patch-package @react-native-documents/picker

Notas:
- El parche incluido es un stub orientativo. Asegúrate de revisar el contenido real de los métodos doInBackground/onPostExecute en node_modules y adaptar los tipos de retorno y parámetros.
- Alternativa más limpia: solicitar al mantenedor del paquete un PR upstream o buscar una versión del picker compatible con tu versión de React Native.
