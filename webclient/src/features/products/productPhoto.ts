export function readProductPhoto(form: FormData): File | undefined {
    const photo = form.get('photo');
    if (!(photo instanceof File) || !photo.name) return;

    if (!/\.(jpg|jpeg|png|webp)$/i.test(photo.name)) {
        throw new Error('Choose a JPG, PNG or WebP image.');
    }

    if (photo.size === 0) throw new Error('The selected photo is empty.');
    return photo;
}
