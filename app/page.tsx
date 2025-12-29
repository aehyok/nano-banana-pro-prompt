import ImageList from "./components/ImageList";

async function getImages() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/images`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch images");
  }

  return res.json();
}

export default async function Home() {
  const { data: images, total } = await getImages();

  return (
    <main style={{ minHeight: "100vh", padding: "2rem" }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        <header style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h1
            style={{
              fontSize: "3rem",
              fontWeight: "bold",
              color: "white",
              marginBottom: "0.5rem",
              textShadow: "0 2px 10px rgba(0,0,0,0.2)",
            }}
          >
            🎨 Nano Banana Pro Gallery
          </h1>
          <p
            style={{
              fontSize: "1.2rem",
              color: "rgba(255,255,255,0.9)",
            }}
          >
            {total} 张精美图片展示
          </p>
        </header>

        <ImageList images={images} />
      </div>
    </main>
  );
}
