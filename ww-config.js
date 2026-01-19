export default {
  editor: {
    label: {
      en: 'YouTube Monthly Views Chart',
    },
    icon: 'chart-bar',
  },
  properties: {
    // ============================================
    // DATA CONFIGURATION
    // ============================================

    monthlyData: {
      label: { en: 'Monthly Data' },
      type: 'Array',
      section: 'settings',
      bindable: true,
      defaultValue: [
        { month: 'Juillet 2024', views: 125000, date: '2024-07-01' },
        { month: 'Août 2024', views: 142000, date: '2024-08-01' },
        { month: 'Septembre 2024', views: 158000, date: '2024-09-01' },
        { month: 'Octobre 2024', views: 167000, date: '2024-10-01' },
        { month: 'Novembre 2024', views: 183000, date: '2024-11-01' },
        { month: 'Décembre 2024', views: 195000, date: '2024-12-01' },
      ],
      options: {
        expandable: true,
        getItemLabel(item) {
          return item.month || item.label || item.title || `Month ${item.id || 'Unknown'}`;
        },
        item: {
          type: 'Object',
          defaultValue: { month: 'New Month', views: 0, date: '' },
          options: {
            item: {
              month: {
                label: { en: 'Month' },
                type: 'Text',
                bindable: true,
              },
              views: {
                label: { en: 'Views' },
                type: 'Number',
                bindable: true,
              },
              date: {
                label: { en: 'Date' },
                type: 'Text',
                bindable: true,
              },
            },
          },
        },
      },
      /* wwEditor:start */
      bindingValidation: {
        type: 'array',
        tooltip: 'Array of objects with month, views, and date properties',
      },
      /* wwEditor:end */
    },

    // Formula properties for dynamic field mapping
    monthlyDataMonthFormula: {
      label: { en: 'Month Field' },
      type: 'Formula',
      section: 'settings',
      options: content => ({
        template: Array.isArray(content.monthlyData) && content.monthlyData.length > 0 ? content.monthlyData[0] : null,
      }),
      defaultValue: {
        type: 'f',
        code: "context.mapping?.['month']",
      },
      hidden: (content, sidepanelContent, boundProps) =>
        !Array.isArray(content.monthlyData) || !content.monthlyData?.length || !boundProps.monthlyData,
    },

    monthlyDataViewsFormula: {
      label: { en: 'Views Field' },
      type: 'Formula',
      section: 'settings',
      options: content => ({
        template: Array.isArray(content.monthlyData) && content.monthlyData.length > 0 ? content.monthlyData[0] : null,
      }),
      defaultValue: {
        type: 'f',
        code: "context.mapping?.['views']",
      },
      hidden: (content, sidepanelContent, boundProps) =>
        !Array.isArray(content.monthlyData) || !content.monthlyData?.length || !boundProps.monthlyData,
    },

    monthlyDataDateFormula: {
      label: { en: 'Date Field (Optional)' },
      type: 'Formula',
      section: 'settings',
      options: content => ({
        template: Array.isArray(content.monthlyData) && content.monthlyData.length > 0 ? content.monthlyData[0] : null,
      }),
      defaultValue: {
        type: 'f',
        code: "context.mapping?.['date']",
      },
      hidden: (content, sidepanelContent, boundProps) =>
        !Array.isArray(content.monthlyData) || !content.monthlyData?.length || !boundProps.monthlyData,
    },

    // ============================================
    // CHART STYLING
    // ============================================

    darkMode: {
      label: { en: 'Dark Mode' },
      type: 'OnOff',
      section: 'style',
      defaultValue: true,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'boolean',
        tooltip: 'Enable dark mode theme',
      },
      /* wwEditor:end */
    },

    useStripedPattern: {
      label: { en: 'Striped Pattern' },
      type: 'OnOff',
      section: 'style',
      defaultValue: true,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'boolean',
        tooltip: 'Apply diagonal stripe pattern to bars',
      },
      /* wwEditor:end */
    },

    highlightLatest: {
      label: { en: 'Highlight Latest Month' },
      type: 'OnOff',
      section: 'style',
      defaultValue: true,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'boolean',
        tooltip: 'Highlight the most recent month with solid color',
      },
      /* wwEditor:end */
    },

    barColor: {
      label: { en: 'Bar Color' },
      type: 'Color',
      section: 'style',
      defaultValue: '#B8D4FF',
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Color for the bars',
      },
      /* wwEditor:end */
    },

    highlightColor: {
      label: { en: 'Highlight Color' },
      type: 'Color',
      section: 'style',
      defaultValue: '#2563EB',
      bindable: true,
      hidden: content => !content?.highlightLatest,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Color for highlighted bar',
      },
      /* wwEditor:end */
    },

    barHoverColor: {
      label: { en: 'Bar Hover Color' },
      type: 'Color',
      section: 'style',
      defaultValue: '#93C5FD',
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Color when hovering over bars',
      },
      /* wwEditor:end */
    },

    barBorderColor: {
      label: { en: 'Bar Border Color' },
      type: 'Color',
      section: 'style',
      defaultValue: 'transparent',
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Border color for the bars',
      },
      /* wwEditor:end */
    },

    barBorderWidth: {
      label: { en: 'Bar Border Width' },
      type: 'Number',
      section: 'style',
      min: 0,
      max: 10,
      step: 1,
      defaultValue: 0,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'number',
        tooltip: 'Border width in pixels',
      },
      /* wwEditor:end */
    },

    barBorderRadius: {
      label: { en: 'Bar Border Radius' },
      type: 'Number',
      section: 'style',
      min: 0,
      max: 20,
      step: 1,
      defaultValue: 8,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'number',
        tooltip: 'Border radius in pixels for rounded bars',
      },
      /* wwEditor:end */
    },

    backgroundColor: {
      label: { en: 'Background Color' },
      type: 'Color',
      section: 'style',
      defaultValue: '#2C2F3E',
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Chart background color',
      },
      /* wwEditor:end */
    },

    gridColor: {
      label: { en: 'Grid Color' },
      type: 'Color',
      section: 'style',
      defaultValue: '#3F4354',
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Grid line color',
      },
      /* wwEditor:end */
    },

    showGrid: {
      label: { en: 'Show Grid' },
      type: 'OnOff',
      section: 'style',
      defaultValue: true,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'boolean',
        tooltip: 'Show or hide grid lines',
      },
      /* wwEditor:end */
    },

    chartHeight: {
      label: { en: 'Chart Height' },
      type: 'Length',
      section: 'style',
      defaultValue: '400px',
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Height of the chart container',
      },
      /* wwEditor:end */
    },

    // ============================================
    // DISPLAY OPTIONS
    // ============================================

    chartTitle: {
      label: { en: 'Chart Title' },
      type: 'Text',
      section: 'settings',
      defaultValue: '',
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Title displayed above the chart',
      },
      /* wwEditor:end */
    },

    showLegend: {
      label: { en: 'Show Legend' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: false,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'boolean',
        tooltip: 'Show or hide the chart legend',
      },
      /* wwEditor:end */
    },

    showValues: {
      label: { en: 'Show Values on Bars' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: false,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'boolean',
        tooltip: 'Display values on top of bars',
      },
      /* wwEditor:end */
    },

    showEvolution: {
      label: { en: 'Show Month Evolution' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: true,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'boolean',
        tooltip: 'Display month-to-month evolution indicators',
      },
      /* wwEditor:end */
    },

    evolutionFormat: {
      label: { en: 'Evolution Format' },
      type: 'TextSelect',
      section: 'settings',
      options: {
        options: [
          { value: 'percentage', label: 'Percentage Only' },
          { value: 'absolute', label: 'Absolute Value Only' },
          { value: 'both', label: 'Both' },
        ],
      },
      defaultValue: 'both',
      bindable: true,
      hidden: content => !content?.showEvolution,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Valid values: percentage | absolute | both',
      },
      /* wwEditor:end */
    },

    positiveEvolutionColor: {
      label: { en: 'Positive Evolution Color' },
      type: 'Color',
      section: 'style',
      defaultValue: '#10B981',
      bindable: true,
      hidden: content => !content?.showEvolution,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Color for positive evolutions',
      },
      /* wwEditor:end */
    },

    negativeEvolutionColor: {
      label: { en: 'Negative Evolution Color' },
      type: 'Color',
      section: 'style',
      defaultValue: '#EF4444',
      bindable: true,
      hidden: content => !content?.showEvolution,
      /* wwEditor:start */
      bindingValidation: {
        type: 'string',
        tooltip: 'Color for negative evolutions',
      },
      /* wwEditor:end */
    },

    animationEnabled: {
      label: { en: 'Enable Animation' },
      type: 'OnOff',
      section: 'settings',
      defaultValue: true,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: 'boolean',
        tooltip: 'Enable or disable chart animations',
      },
      /* wwEditor:end */
    },

    animationDuration: {
      label: { en: 'Animation Duration (ms)' },
      type: 'Number',
      section: 'settings',
      min: 0,
      max: 5000,
      step: 100,
      defaultValue: 1000,
      bindable: true,
      hidden: content => !content?.animationEnabled,
      /* wwEditor:start */
      bindingValidation: {
        type: 'number',
        tooltip: 'Animation duration in milliseconds',
      },
      /* wwEditor:end */
    },
  },

  triggerEvents: [
    {
      name: 'bar-click',
      label: { en: 'On Bar Click' },
      event: {
        month: '',
        views: 0,
        index: 0,
      },
    },
  ],
};
