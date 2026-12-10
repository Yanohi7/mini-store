import type { Product } from '../../api/products';

export const productColumns = [
    { key: 'name', label: 'Name' },
    { key: 'category', label: 'Category' },
    { key: 'price', label: 'Price' },
    { key: 'stockQuantity', label: 'Stock' },
    { key: 'isAvailable', label: 'Status' },
] as const;

export type ProductColumn = typeof productColumns[number]['key'];
export type ProductSort = { column: ProductColumn; direction: 'ascending' | 'descending' };

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function normalize(text: string) {
    return text.normalize('NFC').toLowerCase().replace(/(?<=\d),(?=\d)/g, '.');
}

export function visibleProducts(
    products: Product[],
    categoryNames: ReadonlyMap<number, string>,
    query: string,
    sort?: ProductSort,
) {
    const categoryName = (product: Product) => categoryNames.get(product.categoryId) ?? '-';
    const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
    const matching = terms.length === 0 ? products : products.filter((product) => {
        const fields = normalize([
            product.name, categoryName(product), product.price, product.price.toFixed(2), product.stockQuantity,
        ].join(' '));
        const status = product.isAvailable ? 'available' : 'unavailable';
        return terms.every((term) => fields.includes(term) || status.startsWith(term));
    });

    if (!sort) return matching;

    const compare = (left: Product, right: Product) => {
        switch (sort.column) {
            case 'name': return collator.compare(left.name, right.name);
            case 'category': return collator.compare(categoryName(left), categoryName(right));
            case 'price': return left.price - right.price;
            case 'stockQuantity': return left.stockQuantity - right.stockQuantity;
            case 'isAvailable': return Number(left.isAvailable) - Number(right.isAvailable);
        }
    };
    const direction = sort.direction === 'descending' ? -1 : 1;
    return matching.toSorted((left, right) => direction * compare(left, right));
}
