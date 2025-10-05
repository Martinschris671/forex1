document.addEventListener("DOMContentLoaded", () => {
  // Paths to your SVG sprite files
  const svgSpritePaths = ["svg.html", "flags.html"];

  svgSpritePaths.forEach((svgSpritePath) => {
    fetch(svgSpritePath)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Network response was not ok for ${svgSpritePath}`);
        }
        return response.text();
      })
      .then((data) => {
        // Create a hidden div to hold the SVG content
        const svgContainer = document.createElement("div");
        svgContainer.style.display = "none";
        svgContainer.innerHTML = data;
        document.body.appendChild(svgContainer);
      })
      .catch((error) => {
        console.error("Error fetching or loading SVG sprite:", error);
      });
  });
});
