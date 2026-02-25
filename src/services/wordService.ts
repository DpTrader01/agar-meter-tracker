import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import { saveAs } from 'file-saver';
import { Meter } from './types';

export const wordService = {
    /**
     * Generates a Word document from a template in /public/templates
     * @param meter The full meter object with Form_Data
     */
    generateTemperatureReport: async (meter: Meter) => {
        try {
            // 1. Load the template file as an array buffer
            const response = await fetch('/templates/temp_calibration_template.docx');
            if (!response.ok) throw new Error('Template file not found in /public/templates');

            const content = await response.arrayBuffer();
            const zip = new PizZip(content);

            const doc = new Docxtemplater(zip, {
                paragraphLoop: true,
                linebreaks: true,
            });

            // 2. Prepare the data object matching the tags in Word
            const formData = meter.Form_Data?.tempCalibration;

            const data = {
                serial: meter.Identification.serial,
                customer: meter.Hardware_Configuration.Customer,
                workOrder: meter.Hardware_Configuration.WorkOrder,
                sysNumber: meter.Identification.sysNumber,
                date: formData?.qcTimestamp ? new Date(formData.qcTimestamp).toLocaleDateString() : new Date().toLocaleDateString(),
                signature: formData?.qcSignature || 'N/A',

                // Tables
                calibrationTable: formData?.calibrationTable || [],
                verificationTable: formData?.verificationTable || []
            };

            // 3. Render the document (replace tags)
            doc.render(data);

            // 4. Generate the blob and trigger download
            const out = doc.getZip().generate({
                type: 'blob',
                mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            });

            saveAs(out, `ACI-A-8.2.4-FRM-115_Temperature_Test_${meter.Identification.serial}.docx`);
            return true;
        } catch (error) {
            console.error('Error generating Word document:', error);
            alert('Error generating Word document. Check console for details.');
            return false;
        }
    }
};
