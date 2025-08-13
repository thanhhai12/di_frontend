# Combined Metric Chart

Đây là component gộp của Activity Metrics và Cohort Analytics, cho phép người dùng chọn từ tất cả các loại metric trong một interface duy nhất.

## Tính năng

### Activity Metrics
- Revenue, Cost, Profit
- eCPI, eCPM
- Installs, Active users
- Ad Revenue, IAP Revenue, IAP count
- Pay rate

### Cohort Analytics  
- LTV (Lifetime Value)
- Retention

## Cách hoạt động

1. **Automatic API Selection**: Component tự động xác định API endpoint dựa trên metric được chọn:
   - Activity metrics → `/api/overview/activity-chart`
   - Cohort metrics → `/api/overview/cohort-chart`

2. **Dynamic Controls**: Interface thay đổi dựa trên loại metric:
   - Activity metrics: Breakdown by, Metric
   - Cohort metrics: Breakdown by, Metric, Days, Revenue Type, Ad Format (cho LTV)

3. **Smart Data Processing**: Component xử lý data khác nhau cho từng loại:
   - Activity: Sử dụng `activity_chart_data` field
   - Cohort: Sử dụng `cohort_chart_data` field và `dimension` field

## Props

- `refreshCount`: Trigger để refresh data
- `filtersLoaded`: Boolean để kiểm tra filters đã load
- `localKey`: Object chứa keys cho localStorage

## Usage

```jsx
<CombinedMetricChart
  refreshCount={refreshCount}
  filtersLoaded={filtersLoaded}
  localKey={savedKey}
/>
```
