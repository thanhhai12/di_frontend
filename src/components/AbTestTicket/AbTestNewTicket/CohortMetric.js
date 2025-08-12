
const dateDiffArray = "D1,D2,D3,D4,D5,D6,D7,D8,D9,D10,D11,D12,D13,D14,D15,D16,D17,D18,D19,D20,D21,D22,D23,D24,D25,D26,D27,D28,D29,D30,D45,D60,D90,D120,D150,D180,D210,D240,D270,D300,D330,D360"
export const treeData = [
  {
    key: 'parent_retention',
    label: 'retention',
    selectable: false,
    children: dateDiffArray.split(',').map((value) => {
      return {
        key: "retention." + value,
        label: value,
      }
    })
  },
  {
    key: 'parent_ltv',
    label: 'ltv',
    selectable: false,
    children: [
      {
        key: 'parent_ltv.total',
        label: 'total',
        selectable: false,
        children: dateDiffArray.split(',').map((value) => {
          return {
            key: "ltv.total." + value,
            label: value,
          }
        })
      },
      {
        key: 'parent_ltv.in_app_ads',
        label: 'in_app_ads',
        selectable: false,
        children: [
          {
            key: 'parent_ltv.in_app_ads.total',
            label: 'total',
            selectable: false,
            children: dateDiffArray.split(',').map((value) => {
              return {
                key: "ltv.in_app_ads.total." + value,
                label: value,
              }
            })
          },
          {
            key: 'parent_ltv.in_app_ads.reward',
            label: 'reward',
            selectable: false,
            children: dateDiffArray.split(',').map((value) => {
              return {
                key: "ltv.in_app_ads.reward." + value,
                label: value,
              }
            })
          },
          {
            key: 'parent_ltv.in_app_ads.inter',
            label: 'inter',
            selectable: false,
            children: dateDiffArray.split(',').map((value) => {
              return {
                key: "ltv.in_app_ads.inter." + value,
                label: value,
              }
            })
          },
          {
            key: 'parent_ltv.in_app_ads.banner',
            label: 'banner',
            selectable: false,
            children: dateDiffArray.split(',').map((value) => {
              return {
                key: "ltv.in_app_ads.banner." + value,
                label: value,
              }
            })
          },
          {
            key: 'parent_ltv.in_app_ads.appopen',
            label: 'appopen',
            selectable: false,
            children: dateDiffArray.split(',').map((value) => {
              return {
                key: "ltv.in_app_ads.appopen." + value,
                label: value,
              }
            })
          },
        ]
      },
      {
        key: 'parent_ltv.in_app_purchase',
        label: 'in_app_purchase',
        selectable: false,
        children: dateDiffArray.split(',').map((value) => {
          return {
            key: "ltv.in_app_purchase." + value,
            label: value,
          }
        })
      },
    ]
  },
  {
    key: 'parent_impression',
    label: 'impression',
    selectable: false,
    children: [
      {
        key: 'parent_impression.total',
        label: 'total',
        selectable: false,
        children: dateDiffArray.split(',').map((value) => {
          return {
            key: "impression.total." + value,
            label: value,
          }
        })
      },
      {
        key: 'parent_impression.reward',
        label: 'reward',
        selectable: false,
        children: dateDiffArray.split(',').map((value) => {
          return {
            key: "impression.reward." + value,
            label: value,
          }
        })
      },
      {
        key: 'parent_impression.inter',
        label: 'inter',
        selectable: false,
        children: dateDiffArray.split(',').map((value) => {
          return {
            key: "impression.inter." + value,
            label: value,
          }
        })
      },
      {
        key: 'parent_impression.banner',
        label: 'banner',
        selectable: false,
        children: dateDiffArray.split(',').map((value) => {
          return {
            key: "impression.banner." + value,
            label: value,
          }
        })
      },
      {
        key: 'parent_impression.appopen',
        label: 'appopen',
        selectable: false,
        children: dateDiffArray.split(',').map((value) => {
          return {
            key: "impression.appopen." + value,
            label: value,
          }
        })
      },
    ]
  }
];
