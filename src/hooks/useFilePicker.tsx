// src/hooks/useFilePicker.ts
import { useCallback } from 'react';
import { Platform } from 'react-native';
import DocumentPicker, { types } from '@react-native-documents/picker';

// Definir la interfaz de un archivo seleccionado
interface PickedFile {
  name: string;
  uri: string;
  mimeType?: string;
  size?: number;
}

const useFilePicker = (): (() => Promise<PickedFile[] | null>) => {
  const pickFiles = useCallback(async (): Promise<PickedFile[] | null> => {
    if (Platform.OS === 'web') {
      // Manejo en web con input HTML
      return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.onchange = () => {
          const filesArray = Array.from(input.files || []).map((file) => ({
            name: file.name,
            uri: URL.createObjectURL(file),
            mimeType: file.type,
            size: file.size,
          }));
          resolve(filesArray.length > 0 ? filesArray : null);
        };
        input.click();
      });
    } else {
      try {
        const res = await DocumentPicker.pick({
          type: [
            types.images,
            types.video,
            types.pdf,
            types.plainText,
            types.doc,
            types.docx,
          ],
          allowMultiSelection: true,
        });

        const filesArray = Array.isArray(res) ? res : [res];

        return filesArray.map((file) => ({
          name: file.name ?? 'unknown',
          uri: file.uri,
          mimeType: file.type ?? undefined,
          size: file.size ?? undefined,
        }));
      } catch (err: any) {
        if (err && (err.code === 'DOCUMENT_PICKER_CANCELED' || err.code === 'E_PICKER_CANCELLED')) {
          return null; // usuario canceló
        }
        console.error('Error al seleccionar documentos:', err);
        throw new Error('Fallo al seleccionar los archivos.');
      }
    }
  }, []);

  return pickFiles;
};

export default useFilePicker;