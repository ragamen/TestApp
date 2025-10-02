// src/hooks/useFilePicker.js
import { useCallback } from 'react';
import { Platform } from 'react-native';
import * as DocumentPicker from '@react-native-documents/picker';

const useFilePicker = () => {
  const pickFiles = useCallback(async () => {
    if (Platform.OS === 'web') {
      return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.onchange = () => {
          const filesArray = Array.from(input.files || []).map(file => ({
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
        const result = await DocumentPicker.pick({
          allowMultiSelection: true,
          type: ['*/*'],
        });

        if (result && result.length > 0) {
          return result.map(file => ({
            name: file.name,
            uri: file.uri,
            mimeType: file.mimeType,
            size: file.size,
          }));
        }
        return null;
      } catch (error) {
        if (DocumentPicker.isCancel(error)) {
          return null;
        }
        console.error('Error al seleccionar documentos:', error);
        throw new Error('Fallo al seleccionar los archivos.');
      }
    }
  }, []);

  return pickFiles;
};

export default useFilePicker;
