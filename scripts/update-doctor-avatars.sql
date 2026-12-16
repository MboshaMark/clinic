-- Run once against an existing CarePoint database after deploying the matching
-- files in public/images. This only changes the four demo doctors' avatar paths.
UPDATE doctors SET avatar_url = '/images/doctor-wanjiku.webp'
WHERE full_name = 'Dr. Wanjiku Mwangi';

UPDATE doctors SET avatar_url = '/images/doctor-kamau.webp'
WHERE full_name = 'Dr. James Kamau';

UPDATE doctors SET avatar_url = '/images/doctor-otieno.webp'
WHERE full_name = 'Dr. Esther Otieno';

UPDATE doctors SET avatar_url = '/images/doctor-daniel.webp'
WHERE full_name = 'Dr. Daniel Njoroge';
