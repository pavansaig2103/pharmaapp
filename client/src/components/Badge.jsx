import { label } from '../utils/pharma';

export default function Badge({ type, value }) {
  return <span className={`badge ${type}-${String(value).toLowerCase().replaceAll(' ', '-')}`}>{label(value)}</span>;
}
