export const formatTime12h = (timeStr) => {
    if (!timeStr) return '';
    // If it already has AM/PM, it's already formatted
    if (timeStr.toUpperCase().includes('AM') || timeStr.toUpperCase().includes('PM')) {
        return timeStr;
    }
    try {
        const parts = timeStr.split(':');
        if (parts.length < 2) return timeStr;

        const h = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10);
        if (isNaN(h) || isNaN(m)) return timeStr;

        const ampm = h >= 12 ? 'PM' : 'AM';
        const formattedH = h % 12 || 12; // Handle 0 as 12
        const formattedM = m.toString().padStart(2, '0').slice(0, 2);

        return `${formattedH}:${formattedM} ${ampm}`;
    } catch (e) {
        return timeStr;
    }
};

export const formatDateTime = (dateStr) => {
    if (!dateStr) return '';
    try {
        const date = new Date(dateStr);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    } catch (e) {
        return dateStr;
    }
};
export const isTicketExpired = (details) => {
    if (!details || !details.date || (!details.time && !details.startTime)) return false;
    
    try {
        const [day, month, year] = details.date.split('-').reverse().map(Number);
        const timeStr = details.time || details.startTime;
        const [time, ampm] = timeStr.split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        
        if (ampm === 'PM' && hours < 12) hours += 12;
        if (ampm === 'AM' && hours === 12) hours = 0;
        
        const slotStart = new Date(year, month - 1, day, hours, minutes);
        
        // Add duration if exists (e.g. "1 Hour", "30 Mins")
        let durationMinutes = 30; // Default
        if (details.duration) {
            if (details.duration.toLowerCase().includes('hour')) {
                durationMinutes = parseInt(details.duration) * 60;
            } else if (details.duration.toLowerCase().includes('min')) {
                durationMinutes = parseInt(details.duration);
            }
        }
        
        const slotEnd = new Date(slotStart.getTime() + durationMinutes * 60000);
        return new Date() > slotEnd;
    } catch (e) {
        console.error("Error checking ticket expiry:", e);
        return false;
    }
};
