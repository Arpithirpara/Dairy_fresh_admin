"use client";
import { useRouter } from "next/navigation";

export default function ProductCard({ product, onDelete, onUpdate }) {
  const router = useRouter();

  return (
    <tr>
     <td>
  <img
    src={product.p_img}
    style={{ width: 50, height: 50, objectFit: "cover", borderRadius: 6, cursor: "pointer" }}
    onClick={() => router.push(`/dashboard/products/${product._id}`)}
  />
</td>
<td
  style={{ cursor: "pointer", fontWeight: 500 }}
  onClick={() => router.push(`/dashboard/products/${product._id}`)}
>
  {product.pname}
</td>
<td>{product.pcategory?.name || product.categoryId?.name || product.pcategory}</td>
<td>₹{product.p_price}</td>
<td>{product.pstock}</td>
<td>{product.pweight} {product.pweightUnit}</td>
      <td>
        {/* Edit button → dynamic route pe jaata hai */}
        <button
          onClick={() => router.push(`/dashboard/products/${product._id}/edit`)}
          style={{ marginRight: 6, padding: "5px 12px", borderRadius: 6, border: "1px solid #ccc", cursor: "pointer", color: "white",background: "blue" }}
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(product._id)}
          style={{ padding: "5px 12px", borderRadius: 6, border: "1px solid #f99", color: "white",cursor: "pointer", background: "red" }}
        >
          Delete
        </button>
      </td>
    </tr>
  );
}
