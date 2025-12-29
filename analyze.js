const fs = require("fs");
const data = JSON.parse(fs.readFileSync("./nbp.json", "utf-8"));

// 统计不同类型
const generatedImages = data.filter((item) => {
  const value = item.data?.value || "";
  return value.startsWith("http://") || value.startsWith("https://");
});

const promptsWithRef = data.filter((item) => {
  const value = item.data?.value || "";
  return (
    !(value.startsWith("http://") || value.startsWith("https://")) &&
    item.data?.fileList?.[0]?.url
  );
});

const noImage = data.filter((item) => {
  const value = item.data?.value || "";
  const hasUrl = value.startsWith("http://") || value.startsWith("https://");
  const hasFileList = item.data?.fileList?.[0]?.url;
  return !hasUrl && !hasFileList;
});

console.log("📊 nbp.json 数据分析：");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log(`总记录数: ${data.length}`);
console.log(`  ✨ AI生成图片 (data.value是URL): ${generatedImages.length}`);
console.log(`  📝 提示词+参考图 (fileList): ${promptsWithRef.length}`);
console.log(`  ❌ 无图片: ${noImage.length}`);
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log(
  `\n优化后seed脚本将导入: ${generatedImages.length} 张唯一的AI生成图片`
);
console.log(
  `预计耗时: ${Math.ceil(
    (generatedImages.length * 2) / 60
  )} 分钟 (假设每张图2秒)`
);
