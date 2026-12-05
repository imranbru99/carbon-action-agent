import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "#163026",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 8,
        }}
      >
        <div
          style={{
            width: 14,
            height: 16,
            background: "#e7f0e2",
            borderRadius: 8,
            display: "flex",
          }}
        />
      </div>
    ),
    size,
  );
}
