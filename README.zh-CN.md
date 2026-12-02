# FlipScope

准确率从 **89.37% 升到 98.00%**，新模型却把哪些原本认对的手写数字判错了？**[打开在线演示，直接看这 12 张图 →](https://violetsuyuki.github.io/flipscope/#sample-explorer)**

**新模型纠正了哪些图片，又把哪些原本正确的图片判错了？** 在浏览器中导入两份预测 CSV，按真实类别查看样本，再把选中的错例导出成可离线打开的 HTML。文件在本机处理。

[English](README.md) · [CSV 示例](examples/) · [数据来源和许可](NOTICE.md)

![FlipScope 示例界面](docs/preview.png)

## 打开试用

离线使用时，[下载 FlipScope.html](https://github.com/VioletSUYUKI/flipscope/releases/latest/download/FlipScope.html)，双击即可打开同一组 UCI 手写数字。右上角可切换中文或英文。

在相同的 1,797 张测试图片上，从最近类中心分类器换到最近邻后，准确率从 **89.37%** 提升到 **98.00%**，其中 **167 张被纠正，12 张新增错误**。点击真实类别可筛选对应图片。

## 使用自己的数据

1. 每个模型导出一份 UTF-8 CSV。必需列为 `id,truth,pred`，分别代表样本编号、真实类别、预测类别。可加 `image` 列，填写相对图片目录的路径，例如 `cats/001.jpg`。
2. 点击“导入对比”，分别选择基线和新版 CSV，按需选择图片文件夹。仅有预测表也可以分析。两表按 ID 对齐，可采用不同顺序。若 ID 重复或缺失、标签冲突、CSV 格式有误，界面会提示文件和行号。
3. 在样本检查区切换结果、搜索 ID，勾选最多 100 个样本，然后点击“导出报告”。类别统计覆盖全部配对样本，报告只嵌入选中样本的可用缩略图。

开发与复现命令见 [英文说明](README.md#reproduce-and-develop)。代码采用 MIT 许可证，内置示例图片及其衍生数据遵循 CC BY 4.0。
