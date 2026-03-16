import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatTime12h } from './timeUtils';

export const generateInvoicePDF = (order, user) => {
    console.log("generateInvoicePDF: Starting generation with order:", order);
    try {
        if (!order) {
            alert("Unable to generate invoice: Missing order data.");
            return;
        }

        const doc = new jsPDF();
        
        // Use autoTable directly
        if (typeof autoTable !== 'function') {
            console.error("autoTable is not a function. Library might not be loaded correctly.");
            alert("Download failed: PDF table library not loaded. Please refresh and try again.");
            return;
        }

        const rawOrderId = order._id || order.id || 'N/A';
        const orderId = rawOrderId.toString();
        const items = order.items || [];
        const amount = order.amount || order.totalAmount || 0;
        const createdAt = order.createdAt || new Date();

        // Company Header
        doc.setFontSize(22);
        doc.setTextColor(29, 43, 68); // #1D2B44
        doc.text('Ethree Food Court', 105, 20, { align: 'center' });

        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text('ETHREE FOOD COURT, Padmavathi Ghat, Opp: Pandit Nehru Main Bus Stand, Krishnalanka, VIJAYAWADA - 520 013, Andhra Pradesh', 105, 28, { align: 'center' });
        doc.text('ceo@ethree.in | +91 70369 23456', 105, 33, { align: 'center' });

        doc.setDrawColor(200);
        doc.line(20, 38, 190, 38);

        // Invoice Title
        doc.setFontSize(18);
        doc.setTextColor(0);
        doc.text('INVOICE / RECEIPT', 105, 50, { align: 'center' });

        // Customer & Order Details
        doc.setFontSize(11);
        doc.setTextColor(0);
        doc.text('Bill To:', 20, 65);
        doc.setFontSize(10);
        doc.setTextColor(80);
        doc.text(`Name: ${user?.name || 'Valued Customer'}`, 20, 72);
        doc.text(`Email: ${user?.email || 'N/A'}`, 20, 77);
        doc.text(`Mobile: ${user?.mobile || 'N/A'}`, 20, 82);

        doc.setFontSize(11);
        doc.setTextColor(0);
        doc.text('Invoice Details:', 120, 65);
        doc.setFontSize(10);
        doc.setTextColor(80);
        doc.text(`Invoice No: ${orderId}`, 120, 72);
        doc.text(`Transaction Date: ${new Date(createdAt).toLocaleString('en-IN')}`, 120, 77);
        doc.text(`Venue: Ethree Food Court, Vijayawada`, 120, 82);
        doc.text(`Status: PAID`, 120, 87);

        // Table
        // 5. Prepare Table Data
        const bookingItems = (order.items || []).filter(item => item.id !== 'tax-gst');
        const gstItem = (order.items || []).find(item => item.id === 'tax-gst');
        
        const subtotal = bookingItems.reduce((acc, item) => acc + (Number(item.price) * (item.quantity || 1)), 0);
        const gstAmount = gstItem ? Number(gstItem.price) : Math.round(subtotal * 0.09);
        const totalAmount = subtotal + gstAmount;

        const tableBody = bookingItems.map((item, index) => {
            let details = '';
            if (item.details) {
                if (item.details.date) details += `Date: ${item.details.date.split('-').reverse().join('/')}\n`;
                if (item.details.time || item.details.startTime) {
                    const slot = item.details.time || (item.details.startTime ? formatTime12h(item.details.startTime) : 'N/A');
                    details += `Slot: ${slot}`;
                    if (item.details.duration) details += ` (${item.details.duration})`;
                    details += '\n';
                }
                if (item.details.domes) details += `${item.details.domes} Dome(s) Reserved\n`;
            }
            
            return [
                index + 1,
                {
                    content: `${item.name || 'Item'}${item.stall ? `\n(${item.stall})` : ''}\n${details}`,
                    styles: { fontStyle: 'bold' }
                },
                `${item.quantity || 1}`,
                `INR ${item.price.toFixed(2)}`,
                `INR ${(item.price * (item.quantity || 1)).toFixed(2)}`
            ];
        });

        // Add GST and Total rows
        tableBody.push([
            { content: 'GST (9%)', colSpan: 4, styles: { halign: 'right', fontStyle: 'bold', textColor: [100, 100, 100] } },
            { content: `INR ${gstAmount.toFixed(2)}`, styles: { halign: 'right', fontStyle: 'bold' } }
        ]);
        tableBody.push([
            { content: 'TOTAL BILL', colSpan: 4, styles: { halign: 'right', fontStyle: 'bold', fillColor: [29, 43, 68], textColor: [255, 255, 255] } },
            { content: `INR ${totalAmount.toFixed(2)}`, styles: { halign: 'right', fontStyle: 'bold', fillColor: [29, 43, 68], textColor: [255, 255, 255] } }
        ]);

        autoTable(doc, {
            startY: 95,
            head: [['#', 'Description', 'Qty', 'Unit Price', 'Amount']],
            body: tableBody,
            theme: 'striped',
            headStyles: { fillColor: [29, 43, 68], textColor: 255, fontSize: 10, fontStyle: 'bold' },
            styles: { fontSize: 9, cellPadding: 4 },
            columnStyles: {
                0: { cellWidth: 10 },
                1: { cellWidth: 'auto' },
                2: { cellWidth: 15, halign: 'center' },
                3: { cellWidth: 35, halign: 'right' },
                4: { cellWidth: 35, halign: 'right' }
            }
        });

        // 6. Footer
        const finalY = (doc).lastAutoTable.finalY + 15;
        doc.setFontSize(10);
        doc.setTextColor(29, 43, 68);
        doc.text("Payment Status: PAID (Verified)", 20, finalY);
        
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text("This is an electronically generated receipt for your booking at Ethree Food Court.", 20, finalY + 10);
        doc.text("Thank you for your visit!", 20, finalY + 15);

        // 7. Save the PDF
        doc.save(`Invoice_E3_${order._id || 'Order'}.pdf`);
    } catch (error) {
        alert("An error occurred while generating the PDF. Please check the console for details.");
    }
};
