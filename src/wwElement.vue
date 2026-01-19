<template>
  <div class="youtube-chart-wrapper" :class="{ 'dark-mode': content?.darkMode }" :style="chartContainerStyle">
    <div v-if="content?.chartTitle" class="chart-title">
      {{ content.chartTitle }}
    </div>
    <div class="chart-container">
      <Bar
        :data="chartData"
        :options="chartOptions"
        @click="handleBarClick"
      />
    </div>
  </div>
</template>

<script>
import { computed, watch } from 'vue';
import { Bar } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default {
  name: 'YouTubeMonthlyViewsChart',
  components: {
    Bar,
  },
  props: {
    uid: { type: String, required: true },
    content: { type: Object, required: true },
    /* wwEditor:start */
    wwEditorState: { type: Object, required: true },
    /* wwEditor:end */
  },
  emits: ['trigger-event'],
  setup(props, { emit }) {
    /* wwEditor:start */
    const isEditing = computed(() => {
      return props.wwEditorState?.isEditing || false;
    });
    /* wwEditor:end */

    // Process monthly data with formula mapping
    const processedMonthlyData = computed(() => {
      const items = props.content?.monthlyData || [];
      if (!Array.isArray(items) || items.length === 0) {
        return [];
      }

      const { resolveMappingFormula } = wwLib.wwFormula.useFormula();

      return items.map(item => {
        const month = resolveMappingFormula(props.content?.monthlyDataMonthFormula, item) ?? item.month;
        const views = resolveMappingFormula(props.content?.monthlyDataViewsFormula, item) ?? item.views;
        const date = resolveMappingFormula(props.content?.monthlyDataDateFormula, item) ?? item.date;

        return {
          month: month || 'Unknown',
          views: Number(views) || 0,
          date: date || '',
          originalItem: item,
        };
      });
    });

    // Calculate month-to-month evolutions
    const monthlyEvolutions = computed(() => {
      const data = processedMonthlyData.value;

      return data.map((item, index) => {
        if (index === 0) {
          return {
            ...item,
            evolution: null,
            evolutionPercent: null,
            evolutionAbsolute: null,
          };
        }

        const previousViews = data[index - 1].views;
        const currentViews = item.views;
        const absolute = currentViews - previousViews;
        const percent = previousViews > 0 ? ((absolute / previousViews) * 100) : 0;

        return {
          ...item,
          evolution: absolute,
          evolutionPercent: percent,
          evolutionAbsolute: absolute,
          isPositive: absolute >= 0,
        };
      });
    });

    // Create diagonal stripe pattern
    const createStripePattern = (color) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = 10;
      canvas.height = 10;

      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 10, 10);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(10, 0);
      ctx.moveTo(-2, 2);
      ctx.lineTo(2, -2);
      ctx.moveTo(8, 12);
      ctx.lineTo(12, 8);
      ctx.stroke();

      return ctx.createPattern(canvas, 'repeat');
    };

    // Chart data configuration
    const chartData = computed(() => {
      const data = processedMonthlyData.value;
      const barColor = props.content?.barColor || '#B8D4FF';
      const highlightColor = props.content?.highlightColor || '#2563EB';
      const barHoverColor = props.content?.barHoverColor || '#93C5FD';
      const barBorderColor = props.content?.barBorderColor || 'transparent';
      const barBorderWidth = props.content?.barBorderWidth ?? 0;
      const barBorderRadius = props.content?.barBorderRadius ?? 8;
      const useStripedPattern = props.content?.useStripedPattern ?? true;
      const highlightLatest = props.content?.highlightLatest ?? true;

      // Create background colors array
      const backgroundColors = data.map((item, index) => {
        const isLatest = highlightLatest && index === data.length - 1;
        const color = isLatest ? highlightColor : barColor;

        if (useStripedPattern && !isLatest) {
          return createStripePattern(color);
        }
        return color;
      });

      // Create hover colors array
      const hoverColors = data.map((item, index) => {
        const isLatest = highlightLatest && index === data.length - 1;
        return isLatest ? highlightColor : barHoverColor;
      });

      return {
        labels: data.map(item => item.month),
        datasets: [
          {
            label: 'Vues',
            data: data.map(item => item.views),
            backgroundColor: backgroundColors,
            borderColor: barBorderColor,
            borderWidth: barBorderWidth,
            borderRadius: barBorderRadius,
            hoverBackgroundColor: hoverColors,
            borderSkipped: false,
          },
        ],
      };
    });

    // Chart options configuration
    const chartOptions = computed(() => {
      const showValues = props.content?.showValues ?? false;
      const animationEnabled = props.content?.animationEnabled ?? true;
      const animationDuration = props.content?.animationDuration ?? 1000;
      const showGrid = props.content?.showGrid ?? true;
      const gridColor = props.content?.gridColor || '#374151';
      const showLegend = props.content?.showLegend ?? false;
      const darkMode = props.content?.darkMode ?? false;

      // Dynamic colors based on dark mode
      const textColor = darkMode ? '#E5E7EB' : '#374151';
      const tooltipBg = darkMode ? '#1A1D2E' : '#FFFFFF';
      const tooltipBorder = darkMode ? '#2C2F3E' : '#E5E7EB';
      const positiveColor = props.content?.positiveEvolutionColor || '#10B981';
      const negativeColor = props.content?.negativeEvolutionColor || '#EF4444';

      return {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          intersect: false,
          mode: 'index',
        },
        animation: {
          duration: animationEnabled ? animationDuration : 0,
          easing: 'easeInOutQuart',
        },
        plugins: {
          legend: {
            display: showLegend,
            position: 'top',
            labels: {
              color: textColor,
              font: {
                size: 14,
                weight: '500',
                family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              },
              padding: 16,
              usePointStyle: true,
              pointStyle: 'circle',
            },
          },
          tooltip: {
            enabled: true,
            backgroundColor: tooltipBg,
            titleColor: '#FFFFFF',
            bodyColor: textColor,
            borderColor: tooltipBorder,
            borderWidth: 1,
            padding: { top: 12, right: 16, bottom: 12, left: 16 },
            cornerRadius: 8,
            displayColors: false,
            boxPadding: 6,
            usePointStyle: false,
            titleFont: {
              size: 14,
              weight: '600',
              family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            },
            bodyFont: {
              size: 13,
              weight: '500',
              family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            },
            footerFont: {
              size: 13,
              weight: '600',
              family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            },
            callbacks: {
              title: function(context) {
                const value = context[0].parsed.y;
                const formattedValue = value >= 1000000
                  ? `${(value / 1000000).toFixed(1)}M`
                  : value >= 1000
                    ? `${(value / 1000).toFixed(0)}K`
                    : value.toLocaleString();
                return `Vues : ${formattedValue}`;
              },
              label: function(context) {
                return ''; // Hide default label
              },
              footer: function(context) {
                const showEvolution = props.content?.showEvolution ?? true;
                if (!showEvolution) return [];

                const index = context[0].dataIndex;
                const evolution = monthlyEvolutions.value[index];

                if (!evolution?.evolution || evolution.evolution === null) {
                  return [];
                }

                const percent = evolution.evolutionPercent;
                const isPositive = evolution.isPositive;
                const symbol = isPositive ? '↑' : '↓';

                return [`${symbol} ${Math.abs(percent).toFixed(1)}% par rapport au mois dernier`];
              },
              footerColor: function(context) {
                const showEvolution = props.content?.showEvolution ?? true;
                if (!showEvolution) return textColor;

                const index = context[0].dataIndex;
                const evolution = monthlyEvolutions.value[index];

                if (!evolution?.evolution || evolution.evolution === null) {
                  return textColor;
                }

                return evolution.isPositive ? positiveColor : negativeColor;
              },
            },
          },
          datalabels: showValues ? {
            display: true,
            anchor: 'end',
            align: 'top',
            formatter: (value) => value.toLocaleString(),
            color: textColor,
            font: {
              weight: '600',
              size: 11,
              family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            },
          } : false,
        },
        scales: {
          x: {
            grid: {
              display: showGrid,
              color: gridColor,
              lineWidth: 1,
              drawBorder: false,
            },
            ticks: {
              color: textColor,
              font: {
                size: 12,
                weight: '500',
                family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              },
              padding: 8,
            },
            border: {
              display: false,
            },
          },
          y: {
            beginAtZero: true,
            grid: {
              display: showGrid,
              color: gridColor,
              lineWidth: 1,
              drawBorder: false,
            },
            ticks: {
              color: textColor,
              font: {
                size: 12,
                weight: '500',
                family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              },
              padding: 8,
              callback: function(value) {
                if (value >= 1000000) {
                  return (value / 1000000).toFixed(1) + 'M';
                } else if (value >= 1000) {
                  return (value / 1000).toFixed(0) + 'K';
                }
                return value.toLocaleString();
              },
            },
            border: {
              display: false,
            },
          },
        },
        plugins: [
          // Custom plugin to draw evolution indicators above bars
          {
            id: 'evolutionIndicators',
            afterDatasetsDraw(chart) {
              const showEvolution = props.content?.showEvolution ?? true;
              if (!showEvolution) return;

              const ctx = chart.ctx;
              const meta = chart.getDatasetMeta(0);
              const format = props.content?.evolutionFormat || 'both';
              const positiveColor = props.content?.positiveEvolutionColor || '#10B981';
              const negativeColor = props.content?.negativeEvolutionColor || '#EF4444';
              const darkMode = props.content?.darkMode ?? false;

              meta.data.forEach((bar, index) => {
                const evolution = monthlyEvolutions.value[index];

                if (!evolution?.evolution || evolution.evolution === null) {
                  return;
                }

                const x = bar.x;
                const y = bar.y - 10;
                const isPositive = evolution.isPositive;
                const color = isPositive ? positiveColor : negativeColor;

                // Draw evolution text
                ctx.save();
                ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                ctx.fillStyle = color;

                const symbol = isPositive ? '▲' : '▼';
                const absolute = evolution.evolutionAbsolute;
                const percent = evolution.evolutionPercent;

                let text = '';
                if (format === 'percentage') {
                  text = `${symbol} ${Math.abs(percent).toFixed(1)}%`;
                } else if (format === 'absolute') {
                  const absValue = Math.abs(absolute);
                  const formattedValue = absValue >= 1000 ? `${(absValue / 1000).toFixed(1)}K` : absValue.toLocaleString();
                  text = `${symbol} ${formattedValue}`;
                } else {
                  const absValue = Math.abs(absolute);
                  const formattedValue = absValue >= 1000 ? `${(absValue / 1000).toFixed(1)}K` : absValue.toLocaleString();
                  text = `${symbol} ${formattedValue} (${Math.abs(percent).toFixed(1)}%)`;
                }

                // Draw background for better readability
                const textMetrics = ctx.measureText(text);
                const padding = 6;
                const bgWidth = textMetrics.width + padding * 2;
                const bgHeight = 20;
                const bgX = x - bgWidth / 2;
                const bgY = y - bgHeight;

                ctx.fillStyle = darkMode ? 'rgba(0, 0, 0, 0.7)' : 'rgba(255, 255, 255, 0.9)';
                ctx.roundRect(bgX, bgY, bgWidth, bgHeight, 4);
                ctx.fill();

                // Draw text
                ctx.fillStyle = color;
                ctx.fillText(text, x, y - 4);

                ctx.restore();
              });
            },
          },
        ],
      };
    });

    // Chart container style
    const chartContainerStyle = computed(() => ({
      '--chart-height': props.content?.chartHeight || '400px',
      '--chart-background': props.content?.backgroundColor || 'transparent',
    }));

    // Handle bar click events
    const handleBarClick = (event, activeElements) => {
      if (activeElements && activeElements.length > 0) {
        const index = activeElements[0].index;
        const data = processedMonthlyData.value;

        if (data[index]) {
          emit('trigger-event', {
            name: 'bar-click',
            event: {
              month: data[index].month,
              views: data[index].views,
              index: index,
            },
          });
        }
      }
    };

    // Watch for property changes that affect rendering
    watch(
      () => [
        props.content?.monthlyData,
        props.content?.monthlyDataMonthFormula,
        props.content?.monthlyDataViewsFormula,
        props.content?.monthlyDataDateFormula,
        props.content?.darkMode,
        props.content?.useStripedPattern,
        props.content?.highlightLatest,
        props.content?.barColor,
        props.content?.highlightColor,
        props.content?.barHoverColor,
        props.content?.barBorderColor,
        props.content?.barBorderWidth,
        props.content?.barBorderRadius,
        props.content?.backgroundColor,
        props.content?.gridColor,
        props.content?.showGrid,
        props.content?.chartHeight,
        props.content?.chartTitle,
        props.content?.showLegend,
        props.content?.showValues,
        props.content?.showEvolution,
        props.content?.evolutionFormat,
        props.content?.positiveEvolutionColor,
        props.content?.negativeEvolutionColor,
        props.content?.animationEnabled,
        props.content?.animationDuration,
      ],
      () => {
        // Chart reactivity handled by computed properties
      },
      { deep: true }
    );

    return {
      chartData,
      chartOptions,
      chartContainerStyle,
      handleBarClick,
      /* wwEditor:start */
      isEditing,
      /* wwEditor:end */
    };
  },
};
</script>

<style lang="scss" scoped>
.youtube-chart-wrapper {
  width: 100%;
  background: var(--chart-background);
  padding: 24px;
  border-radius: 16px;
  transition: all 0.3s ease;
  position: relative;

  // Modern light mode (default)
  &:not(.dark-mode) {
    box-shadow:
      0 1px 3px rgba(0, 0, 0, 0.05),
      0 1px 2px rgba(0, 0, 0, 0.05);

    &:hover {
      box-shadow:
        0 4px 6px rgba(0, 0, 0, 0.07),
        0 2px 4px rgba(0, 0, 0, 0.06);
    }

    .chart-title {
      color: #111827;
      background: linear-gradient(135deg, #1F2937 0%, #374151 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
  }

  // Modern dark mode
  &.dark-mode {
    background: var(--chart-background);
    box-shadow:
      0 4px 6px rgba(0, 0, 0, 0.3),
      0 1px 3px rgba(0, 0, 0, 0.2),
      inset 0 1px 0 rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.05);

    &:hover {
      box-shadow:
        0 8px 12px rgba(0, 0, 0, 0.4),
        0 2px 6px rgba(0, 0, 0, 0.3),
        inset 0 1px 0 rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.08);
    }

    .chart-title {
      color: #F9FAFB;
      background: linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      text-shadow: 0 2px 8px rgba(59, 130, 246, 0.2);
    }
  }
}

.chart-title {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 24px;
  text-align: center;
  letter-spacing: -0.025em;
  line-height: 1.2;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.chart-container {
  width: 100%;
  height: var(--chart-height);
  position: relative;

  canvas {
    border-radius: 8px;
  }
}

/* Responsive design */
@media (max-width: 768px) {
  .youtube-chart-wrapper {
    padding: 20px;
    border-radius: 12px;
  }

  .chart-title {
    font-size: 24px;
    margin-bottom: 20px;
  }
}

@media (max-width: 480px) {
  .youtube-chart-wrapper {
    padding: 16px;
    border-radius: 12px;
  }

  .chart-title {
    font-size: 20px;
    margin-bottom: 16px;
    letter-spacing: -0.015em;
  }
}

/* Smooth animations */
@media (prefers-reduced-motion: reduce) {
  .youtube-chart-wrapper {
    transition: none;
  }
}
</style>
