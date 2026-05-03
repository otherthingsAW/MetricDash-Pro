# MetricDash-Pro
针对个人开发者设计的轻量级服务器性能监控与可视化看板。

基于 Flask + Psutil。后端需定时采集 CPU、内存及磁盘数据并存入 SQLite。前端使用 Chart.js 绘制实时折线图。挑战点在于：通过 WebSocket（或长轮询）实现数据的零刷新同步，并设置一个阈值报警逻辑。
