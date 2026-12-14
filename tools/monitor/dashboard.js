// SPDX-License-Identifier: GPL-3.0-or-later
// Offline dashboard. Logs are data, never markup or commands.
'use strict';
const $ = id => document.getElementById(id);
const num = Number.isFinite;
const f = (v, d=1) => num(v) ? v.toLocaleString('es-CO',{minimumFractionDigits:d,maximumFractionDigits:d}) : '—';
const time = t => num(t) ? new Date(t).toLocaleTimeString('es-CO',{hour12:false}) : '—';
const fields = [
  ['rate','FPS del intervalo',2,1],['ms','Última media · ms/cuadro',1,-1],
  ['prep','Preparación · ms',1,-1],['copy','Copias · ms',1,-1],['tex','Texturas · ms',1,-1],
  ['back','Retorno a CPU · ms',1,-1],['gpuWait','Espera de GPU · ms',1,-1],['wait','Espera de pipelines · ms',1,-1],
  ['busy','Cola GPU ocupada · %',1],['idle','Cola GPU vacía · ms',1,-1],
  ['refresh','Actualizaciones · ms',1,-1],['heapWait','Espera de descriptores · ms',1,-1],
  ['guard','Guardas de memoria · ms',1,-1],['scanMB','Comparación en CPU · MB',1],
  ['fills','Rellenos GPU / cuadro',1],['own','VRAM del motor · MiB',0],
  ['budget','Presupuesto local · MiB',0],['shared','Memoria compartida · MiB',0],
  ['draw','Dibujos / cuadro',0],['dropped','Sin pipeline / cuadro',0],
  ['indirect','Indirectos omitidos / cuadro',0],['pending','Pipelines en preparación',0,-1],
  ['shaderFails','Shaders fallidos observados',0,-1],['n','Cuadros del intervalo',0],['dt','Intervalo · s',2],['ab','Fase A/B · bits',0]
];
// Numerical reports only. v8 without and with queue hints, then v9 A/B.
const demo = [
  [
    {"t":1797263714918,"rate":6.718637,"n":38,"dt":5.655909,"fps":8.1,"ms":123.9,"prep":59.8,"copy":15.2,"tex":4,"back":11,"wait":25.8,"refresh":12.1,"draw":5100,"pending":0,"dropped":132,"indirect":516,"own":2965,"budget":3322,"shared":4926,"scanMB":30.7},
    {"t":1797263720348,"rate":7.735527,"n":42,"dt":5.429494,"fps":7.5,"ms":133.4,"prep":47.3,"copy":17.6,"tex":4,"back":14.5,"wait":8.3,"refresh":15.7,"draw":3780,"pending":0,"dropped":123,"indirect":516,"own":2970,"budget":3333,"shared":4835,"scanMB":29.4},
    {"t":1797263725591,"rate":9.727263,"n":51,"dt":5.242996,"fps":10.9,"ms":91.9,"prep":46.9,"copy":14.4,"tex":6,"back":11.8,"wait":2,"refresh":11.3,"draw":2262,"pending":0,"dropped":188,"indirect":516,"own":2973,"budget":3331,"shared":4839,"scanMB":28.2},
    {"t":1797263730816,"rate":5.741708,"n":30,"dt":5.224926,"fps":6.9,"ms":144.9,"prep":43.3,"copy":13.3,"tex":5.2,"back":13.2,"wait":17.7,"refresh":11.1,"draw":4087,"pending":0,"dropped":147,"indirect":542,"own":2975,"budget":3333,"shared":4912,"scanMB":32.8},
    {"t":1797263736075,"rate":9.126209,"n":48,"dt":5.259577,"fps":7.7,"ms":130.2,"prep":43.4,"copy":15,"tex":4.2,"back":10.6,"wait":3.3,"refresh":12.3,"draw":2913,"pending":0,"dropped":150,"indirect":516,"own":2981,"budget":3333,"shared":4835,"scanMB":31.5},
    {"t":1797263741272,"rate":11.160966,"n":58,"dt":5.196683,"fps":10.8,"ms":92.8,"prep":44.3,"copy":13.6,"tex":5.2,"back":12.6,"wait":0.2,"refresh":10.6,"draw":2870,"pending":0,"dropped":127,"indirect":513,"own":2982,"budget":3331,"shared":4896,"scanMB":27.5},
    {"t":1797263746486,"rate":12.466238,"n":65,"dt":5.214083,"fps":15,"ms":66.5,"prep":50.2,"copy":15,"tex":4.1,"back":13.8,"wait":0.7,"refresh":12.2,"draw":2621,"pending":0,"dropped":133,"indirect":514,"own":2984,"budget":3338,"shared":4818,"scanMB":30.1},
    {"t":1797263751600,"rate":15.64258,"n":80,"dt":5.114246,"fps":16.9,"ms":59.1,"prep":41,"copy":11.9,"tex":3.7,"back":14.3,"wait":0,"refresh":9.4,"draw":1952,"pending":0,"dropped":121,"indirect":506,"own":2985,"budget":3333,"shared":4762,"scanMB":30.9},
    {"t":1797263756735,"rate":16.360199,"n":84,"dt":5.134412,"fps":16.9,"ms":59.3,"prep":41.6,"copy":12.1,"tex":3.8,"back":14.3,"wait":0,"refresh":9.7,"draw":1955,"pending":0,"dropped":125,"indirect":504,"own":2986,"budget":3325,"shared":4771,"scanMB":30.2},
    {"t":1797263761985,"rate":11.6182,"n":61,"dt":5.250383,"fps":4.8,"ms":208.7,"prep":61.4,"copy":20.2,"tex":5.4,"back":14.9,"wait":18.2,"refresh":15.9,"draw":4373,"pending":0,"dropped":183,"indirect":545,"own":2992,"budget":3331,"shared":4789,"scanMB":29.2},
    {"t":1797263767119,"rate":14.609315,"n":75,"dt":5.133711,"fps":15.3,"ms":65.2,"prep":45.7,"copy":13.8,"tex":3.9,"back":14.2,"wait":0,"refresh":10.9,"draw":2781,"pending":0,"dropped":121,"indirect":530,"own":2993,"budget":3331,"shared":4781,"scanMB":30.2},
    {"t":1797263772333,"rate":13.809029,"n":72,"dt":5.21398,"fps":14.3,"ms":70,"prep":47.4,"copy":15.2,"tex":3.1,"back":13.5,"wait":0,"refresh":11.9,"draw":3104,"pending":0,"dropped":122,"indirect":504,"own":2994,"budget":3327,"shared":4829,"scanMB":29.1},
    {"t":1797263777535,"rate":13.648521,"n":71,"dt":5.202029,"fps":10.5,"ms":94.9,"prep":64.3,"copy":21.9,"tex":4,"back":16.3,"wait":2.1,"refresh":17.4,"draw":4926,"pending":0,"dropped":135,"indirect":489,"own":3007,"budget":3331,"shared":4867,"scanMB":31.7},
    {"t":1797263782749,"rate":11.506705,"n":60,"dt":5.214351,"fps":11.8,"ms":84.9,"prep":55.2,"copy":17.7,"tex":5.1,"back":15.3,"wait":0.7,"refresh":12.8,"draw":5128,"pending":0,"dropped":126,"indirect":496,"own":3008,"budget":3331,"shared":4847,"scanMB":29.9},
    {"t":1797263787874,"rate":11.708162,"n":60,"dt":5.12463,"fps":11.8,"ms":84.8,"prep":48.6,"copy":15.7,"tex":3.5,"back":14.5,"wait":0,"refresh":12.1,"draw":4751,"pending":0,"dropped":130,"indirect":502,"own":3008,"budget":3339,"shared":4843,"scanMB":29.5},
    {"t":1797263793024,"rate":13.979331,"n":72,"dt":5.150461,"fps":12.3,"ms":81.5,"prep":58.1,"copy":21.4,"tex":3.4,"back":15.4,"wait":0.1,"refresh":16.6,"draw":5112,"pending":0,"dropped":287,"indirect":471,"own":3009,"budget":3327,"shared":4879,"scanMB":29.8},
    {"t":1797263798140,"rate":14.073366,"n":72,"dt":5.116047,"fps":14.9,"ms":67.1,"prep":52.2,"copy":15.6,"tex":4.4,"back":14.4,"wait":0,"refresh":12.9,"draw":3208,"pending":0,"dropped":114,"indirect":466,"own":3014,"budget":3339,"shared":4837,"scanMB":29.7},
    {"t":1797263803348,"rate":12.288772,"n":64,"dt":5.208006,"fps":11.7,"ms":85.2,"prep":47.2,"copy":14.4,"tex":3.4,"back":14,"wait":0.3,"refresh":11.1,"draw":4795,"pending":0,"dropped":112,"indirect":466,"own":3017,"budget":3331,"shared":4855,"scanMB":30.1},
    {"t":1797263808546,"rate":12.697975,"n":66,"dt":5.197679,"fps":12.8,"ms":78.3,"prep":57,"copy":19.2,"tex":5,"back":15.2,"wait":0,"refresh":15.4,"draw":3937,"pending":0,"dropped":324,"indirect":512,"own":3017,"budget":3339,"shared":4823,"scanMB":29},
    {"t":1797263813699,"rate":13.196061,"n":68,"dt":5.153053,"fps":11.4,"ms":88.1,"prep":59,"copy":21.3,"tex":4.1,"back":14.5,"wait":0.2,"refresh":15.9,"draw":5387,"pending":0,"dropped":130,"indirect":486,"own":3084,"budget":3367,"shared":4872,"scanMB":30},
    {"t":1797263818959,"rate":12.167578,"n":64,"dt":5.25988,"fps":13.4,"ms":74.4,"prep":48.2,"copy":15.5,"tex":4.4,"back":11,"wait":0.1,"refresh":12.4,"draw":2697,"pending":0,"dropped":96,"indirect":498,"own":3077,"budget":3367,"shared":4802,"scanMB":31.5},
    {"t":1797263824298,"rate":12.361231,"n":66,"dt":5.339274,"fps":11.9,"ms":84,"prep":41,"copy":12.7,"tex":3.4,"back":9.6,"wait":0.4,"refresh":11.9,"draw":1813,"pending":0,"dropped":176,"indirect":402,"own":3088,"budget":3367,"shared":4769,"scanMB":26},
    {"t":1797263829480,"rate":11.579902,"n":60,"dt":5.181391,"fps":12.9,"ms":77.8,"prep":44,"copy":12.1,"tex":4.5,"back":12.5,"wait":0,"refresh":9.9,"draw":2061,"pending":0,"dropped":147,"indirect":478,"own":3094,"budget":3367,"shared":4665,"scanMB":31.3},
    {"t":1797263835114,"rate":9.406668,"n":53,"dt":5.634301,"fps":6.4,"ms":157,"prep":54.1,"copy":13.6,"tex":1.1,"back":16.5,"wait":16.2,"refresh":12.8,"draw":1964,"pending":0,"dropped":135,"indirect":316,"own":3115,"budget":3367,"shared":4687,"scanMB":23.3},
    {"t":1797263840417,"rate":8.484964,"n":45,"dt":5.303499,"fps":8.4,"ms":119.7,"prep":51,"copy":18.8,"tex":6.7,"back":14.2,"wait":0,"refresh":15.9,"draw":3845,"pending":0,"dropped":398,"indirect":388,"own":3114,"budget":3367,"shared":4818,"scanMB":29.3},
    {"t":1797263845559,"rate":12.641023,"n":65,"dt":5.141989,"fps":20.1,"ms":49.8,"prep":36.4,"copy":10.5,"tex":3,"back":7.5,"wait":1.5,"refresh":8.5,"draw":1034,"pending":0,"dropped":111,"indirect":385,"own":3109,"budget":3367,"shared":4864,"scanMB":24.5},
    {"t":1797263851012,"rate":15.405548,"n":84,"dt":5.452581,"fps":16.2,"ms":61.6,"prep":47.6,"copy":14.7,"tex":3.6,"back":13.8,"wait":5.9,"refresh":12,"draw":3330,"pending":0,"dropped":110,"indirect":490,"own":3110,"budget":3367,"shared":4800,"scanMB":34.1},
    {"t":1797263856245,"rate":14.524017,"n":76,"dt":5.232712,"fps":16.2,"ms":61.5,"prep":48,"copy":14.4,"tex":3.7,"back":11.1,"wait":0.5,"refresh":11.7,"draw":3553,"pending":0,"dropped":95,"indirect":497,"own":3125,"budget":3367,"shared":4769,"scanMB":29.4},
    {"t":1797263861431,"rate":14.655354,"n":76,"dt":5.185818,"fps":14.7,"ms":68.3,"prep":49.7,"copy":14.8,"tex":4.1,"back":11.4,"wait":0,"refresh":12.1,"draw":3543,"pending":0,"dropped":96,"indirect":497,"own":3125,"budget":3367,"shared":4683,"scanMB":28.9},
    {"t":1797263866638,"rate":15.362673,"n":80,"dt":5.207427,"fps":15.3,"ms":65.3,"prep":48.1,"copy":14.2,"tex":3.8,"back":11.5,"wait":0.1,"refresh":11.5,"draw":3567,"pending":0,"dropped":100,"indirect":499,"own":3125,"budget":3367,"shared":4665,"scanMB":29.5},
    {"t":1797263871754,"rate":14.464417,"n":74,"dt":5.116003,"fps":13.9,"ms":71.7,"prep":54,"copy":16.9,"tex":4.2,"back":11.9,"wait":0,"refresh":13.9,"draw":3559,"pending":0,"dropped":95,"indirect":508,"own":3125,"budget":3358,"shared":4656,"scanMB":29.6},
    {"t":1797263876949,"rate":14.630747,"n":76,"dt":5.19454,"fps":15.1,"ms":66.4,"prep":48.2,"copy":14.4,"tex":3.9,"back":11.5,"wait":0,"refresh":11.5,"draw":3549,"pending":0,"dropped":99,"indirect":499,"own":3126,"budget":3367,"shared":4657,"scanMB":29.3},
    {"t":1797263882036,"rate":14.939506,"n":76,"dt":5.087183,"fps":15.8,"ms":63.4,"prep":48.3,"copy":14.6,"tex":3.8,"back":11.4,"wait":0,"refresh":11.6,"draw":3548,"pending":0,"dropped":90,"indirect":485,"own":3126,"budget":3367,"shared":4657,"scanMB":29.1},
    {"t":1797263887172,"rate":15.576649,"n":80,"dt":5.135893,"fps":15.8,"ms":63.2,"prep":47.9,"copy":14,"tex":3.8,"back":11.2,"wait":0,"refresh":11.2,"draw":3501,"pending":0,"dropped":93,"indirect":486,"own":3126,"budget":3367,"shared":4658,"scanMB":29.4},
    {"t":1797263892314,"rate":14.97362,"n":77,"dt":5.142377,"fps":15.6,"ms":64.1,"prep":48.8,"copy":14.9,"tex":3.9,"back":11.5,"wait":0,"refresh":12.3,"draw":3520,"pending":0,"dropped":105,"indirect":495,"own":3126,"budget":3367,"shared":4661,"scanMB":29.4},
    {"t":1797263897480,"rate":15.484952,"n":80,"dt":5.166306,"fps":15.9,"ms":62.9,"prep":48.1,"copy":14,"tex":3.8,"back":11.5,"wait":0,"refresh":11.3,"draw":3499,"pending":0,"dropped":94,"indirect":482,"own":3123,"budget":3367,"shared":4673,"scanMB":29.2},
    {"t":1797263902734,"rate":15.228361,"n":80,"dt":5.253356,"fps":15.5,"ms":64.4,"prep":47.5,"copy":14,"tex":3.7,"back":11.8,"wait":0,"refresh":11.2,"draw":3532,"pending":0,"dropped":94,"indirect":506,"own":3123,"budget":3367,"shared":4656,"scanMB":29.2},
    {"t":1797263907881,"rate":15.930828,"n":82,"dt":5.147253,"fps":15.8,"ms":63.1,"prep":48.7,"copy":14.1,"tex":3.9,"back":11.2,"wait":0,"refresh":11.5,"draw":3478,"pending":0,"dropped":89,"indirect":480,"own":3123,"budget":3367,"shared":4657,"scanMB":29.2},
    {"t":1797263913032,"rate":16.501423,"n":85,"dt":5.151071,"fps":16.5,"ms":60.6,"prep":45.5,"copy":14.1,"tex":3.6,"back":11.4,"wait":0,"refresh":11,"draw":3449,"pending":0,"dropped":90,"indirect":477,"own":3123,"budget":3367,"shared":4663,"scanMB":29.4},
    {"t":1797263918213,"rate":15.439404,"n":80,"dt":5.181547,"fps":14.7,"ms":67.9,"prep":52.6,"copy":15.8,"tex":3.3,"back":12.6,"wait":0.1,"refresh":12.9,"draw":3363,"pending":0,"dropped":95,"indirect":483,"own":3123,"budget":3367,"shared":4658,"scanMB":29.1},
    {"t":1797263923296,"rate":15.542312,"n":79,"dt":5.082899,"fps":15.7,"ms":63.5,"prep":49.8,"copy":15.5,"tex":3.8,"back":11.2,"wait":0,"refresh":12.9,"draw":3459,"pending":0,"dropped":91,"indirect":485,"own":3123,"budget":3367,"shared":4657,"scanMB":29.1},
    {"t":1797263928443,"rate":16.1286,"n":83,"dt":5.146138,"fps":16.4,"ms":61,"prep":47.7,"copy":14,"tex":3.7,"back":11.4,"wait":0,"refresh":11.1,"draw":3465,"pending":0,"dropped":90,"indirect":476,"own":3123,"budget":3367,"shared":4685,"scanMB":29.2},
    {"t":1797263933582,"rate":15.56578,"n":80,"dt":5.139479,"fps":15.8,"ms":63.1,"prep":48.7,"copy":14.9,"tex":3.8,"back":11.3,"wait":0,"refresh":11.5,"draw":3602,"pending":0,"dropped":90,"indirect":492,"own":3123,"budget":3367,"shared":4685,"scanMB":29.4},
    {"t":1797263938749,"rate":16.064941,"n":83,"dt":5.16653,"fps":16.2,"ms":61.8,"prep":47.3,"copy":14.3,"tex":3.6,"back":11.3,"wait":0,"refresh":11.2,"draw":3529,"pending":0,"dropped":104,"indirect":499,"own":3123,"budget":3367,"shared":4677,"scanMB":29.4}
  ],
  [
    {"t":1797263267160,"rate":7.649624,"n":45,"dt":5.882642,"fps":7.4,"ms":134.8,"prep":61.3,"copy":23.3,"tex":4.4,"back":12.5,"wait":15.2,"refresh":15.3,"draw":4595,"pending":0,"dropped":114,"indirect":516,"own":3042,"budget":3367,"shared":4949,"scanMB":26.2},
    {"t":1797263272660,"rate":9.453873,"n":52,"dt":5.500391,"fps":9.5,"ms":105.6,"prep":47,"copy":13.6,"tex":3.6,"back":11.4,"wait":3.1,"refresh":11.9,"draw":3562,"pending":0,"dropped":159,"indirect":530,"own":3045,"budget":3367,"shared":5020,"scanMB":28.1},
    {"t":1797263278068,"rate":9.616035,"n":52,"dt":5.407634,"fps":7.8,"ms":128.4,"prep":46.7,"copy":14.6,"tex":4.1,"back":11.3,"wait":2.1,"refresh":12.1,"draw":3932,"pending":0,"dropped":125,"indirect":520,"own":3048,"budget":3367,"shared":5023,"scanMB":31.7},
    {"t":1797263283412,"rate":8.045293,"n":43,"dt":5.34474,"fps":9.1,"ms":110.5,"prep":62.8,"copy":24.5,"tex":4.5,"back":14.2,"wait":16.1,"refresh":20.2,"draw":2645,"pending":0,"dropped":127,"indirect":530,"own":3070,"budget":3367,"shared":4936,"scanMB":29.5},
    {"t":1797263288887,"rate":7.853834,"n":43,"dt":5.475033,"fps":11.8,"ms":84.6,"prep":48.8,"copy":16.3,"tex":3.6,"back":14.6,"wait":0,"refresh":13.3,"draw":4428,"pending":0,"dropped":135,"indirect":526,"own":3071,"budget":3367,"shared":4976,"scanMB":31.9},
    {"t":1797263294222,"rate":11.99794,"n":64,"dt":5.334249,"fps":13.2,"ms":75.8,"prep":44.1,"copy":14.3,"tex":3.3,"back":12.4,"wait":0,"refresh":11.8,"draw":2464,"pending":0,"dropped":131,"indirect":525,"own":3076,"budget":3367,"shared":4959,"scanMB":29.4},
    {"t":1797263299523,"rate":14.14607,"n":75,"dt":5.301826,"fps":12.6,"ms":79.4,"prep":47.2,"copy":15.3,"tex":4.6,"back":11.5,"wait":0.4,"refresh":12.3,"draw":2681,"pending":0,"dropped":150,"indirect":510,"own":3077,"budget":3367,"shared":4858,"scanMB":30.9},
    {"t":1797263304767,"rate":14.87442,"n":78,"dt":5.243902,"fps":15,"ms":66.5,"prep":43.2,"copy":12.3,"tex":4.4,"back":14.2,"wait":0,"refresh":9.9,"draw":1865,"pending":0,"dropped":119,"indirect":487,"own":3078,"budget":3367,"shared":4790,"scanMB":30.2},
    {"t":1797263309972,"rate":13.64137,"n":71,"dt":5.204756,"fps":14.2,"ms":70.5,"prep":46.6,"copy":14.8,"tex":3,"back":14.2,"wait":0.2,"refresh":12,"draw":3395,"pending":0,"dropped":126,"indirect":474,"own":3080,"budget":3367,"shared":4807,"scanMB":30.1},
    {"t":1797263315234,"rate":11.972796,"n":63,"dt":5.261929,"fps":13.6,"ms":73.8,"prep":45.4,"copy":14.2,"tex":3.2,"back":13.3,"wait":10.1,"refresh":11,"draw":3050,"pending":0,"dropped":128,"indirect":470,"own":3081,"budget":3367,"shared":4819,"scanMB":29.9},
    {"t":1797263320458,"rate":14.356089,"n":75,"dt":5.224264,"fps":11.9,"ms":84.2,"prep":53.8,"copy":16.8,"tex":5.1,"back":14.7,"wait":0,"refresh":13.2,"draw":3196,"pending":0,"dropped":135,"indirect":500,"own":3082,"budget":3367,"shared":4847,"scanMB":30.2},
    {"t":1797263325669,"rate":12.089889,"n":63,"dt":5.210966,"fps":5.8,"ms":171.6,"prep":54.9,"copy":17.3,"tex":5.9,"back":11.5,"wait":0.4,"refresh":14.6,"draw":2684,"pending":0,"dropped":138,"indirect":506,"own":3083,"budget":3367,"shared":4967,"scanMB":28.7},
    {"t":1797263330872,"rate":11.915815,"n":62,"dt":5.203169,"fps":11.2,"ms":89.1,"prep":49.1,"copy":16.2,"tex":3.3,"back":13.9,"wait":0,"refresh":12.1,"draw":4946,"pending":0,"dropped":137,"indirect":548,"own":3084,"budget":3367,"shared":4972,"scanMB":30.7},
    {"t":1797263336106,"rate":10.699996,"n":56,"dt":5.233647,"fps":8.8,"ms":113,"prep":64.3,"copy":20.2,"tex":4.5,"back":17.3,"wait":0.6,"refresh":15.1,"draw":4863,"pending":0,"dropped":126,"indirect":506,"own":3085,"budget":3367,"shared":4871,"scanMB":29.2},
    {"t":1797263341392,"rate":9.836936,"n":52,"dt":5.286199,"fps":10.9,"ms":92,"prep":53.4,"copy":18.2,"tex":6.3,"back":13.8,"wait":0,"refresh":14.9,"draw":2526,"pending":0,"dropped":207,"indirect":485,"own":3086,"budget":3367,"shared":4914,"scanMB":29.6},
    {"t":1797263346540,"rate":12.433348,"n":64,"dt":5.147447,"fps":12.8,"ms":78.3,"prep":54.3,"copy":18.5,"tex":4.4,"back":15.9,"wait":0.2,"refresh":14.1,"draw":4194,"pending":0,"dropped":126,"indirect":488,"own":3086,"budget":3367,"shared":4932,"scanMB":31.4},
    {"t":1797263351635,"rate":14.914975,"n":76,"dt":5.09555,"fps":11.9,"ms":83.8,"prep":51.7,"copy":18,"tex":3.6,"back":12.9,"wait":0.3,"refresh":13.5,"draw":4591,"pending":0,"dropped":123,"indirect":485,"own":3091,"budget":3367,"shared":4947,"scanMB":29.7},
    {"t":1797263356728,"rate":11.978089,"n":61,"dt":5.092632,"fps":12.8,"ms":77.8,"prep":53,"copy":17.1,"tex":4.8,"back":15,"wait":0,"refresh":13,"draw":4082,"pending":0,"dropped":127,"indirect":475,"own":3092,"budget":3359,"shared":4954,"scanMB":30.2},
    {"t":1797263361942,"rate":12.657517,"n":66,"dt":5.214293,"fps":12.8,"ms":78.1,"prep":57,"copy":19,"tex":3.8,"back":18.3,"wait":1.1,"refresh":14.9,"draw":3500,"pending":0,"dropped":139,"indirect":467,"own":3092,"budget":3367,"shared":4891,"scanMB":30.2},
    {"t":1797263367170,"rate":12.05055,"n":63,"dt":5.227977,"fps":11.6,"ms":86.1,"prep":48.2,"copy":16.9,"tex":3.2,"back":14.8,"wait":0,"refresh":12.9,"draw":5136,"pending":0,"dropped":125,"indirect":464,"own":3094,"budget":3367,"shared":5002,"scanMB":29.6},
    {"t":1797263372314,"rate":13.218645,"n":68,"dt":5.144249,"fps":13.5,"ms":74.3,"prep":44.5,"copy":14,"tex":4.2,"back":10.4,"wait":0,"refresh":10.8,"draw":2598,"pending":0,"dropped":102,"indirect":494,"own":3086,"budget":3367,"shared":4852,"scanMB":30.5},
    {"t":1797263377517,"rate":14.992319,"n":78,"dt":5.202664,"fps":15.6,"ms":64.2,"prep":40.9,"copy":11.8,"tex":3.1,"back":12.6,"wait":1.9,"refresh":9.3,"draw":1798,"pending":0,"dropped":124,"indirect":377,"own":3108,"budget":3367,"shared":4772,"scanMB":30.2},
    {"t":1797263382748,"rate":12.999655,"n":68,"dt":5.230908,"fps":8.9,"ms":112.3,"prep":35.4,"copy":9.9,"tex":2.9,"back":10.3,"wait":3.7,"refresh":8.4,"draw":1229,"pending":0,"dropped":123,"indirect":352,"own":3124,"budget":3367,"shared":4775,"scanMB":27.2},
    {"t":1797263388180,"rate":9.019916,"n":49,"dt":5.432423,"fps":9.5,"ms":105.4,"prep":39,"copy":12.5,"tex":3.2,"back":12.9,"wait":17.6,"refresh":10.7,"draw":1947,"pending":0,"dropped":167,"indirect":299,"own":3129,"budget":3367,"shared":4777,"scanMB":25.8},
    {"t":1797263393839,"rate":4.771618,"n":27,"dt":5.658458,"fps":5.5,"ms":181.3,"prep":48.5,"copy":16.8,"tex":8.4,"back":9.9,"wait":1.6,"refresh":13.4,"draw":3278,"pending":0,"dropped":276,"indirect":489,"own":3128,"budget":3367,"shared":4960,"scanMB":29.3},
    {"t":1797263399659,"rate":6.872856,"n":40,"dt":5.819997,"fps":9.5,"ms":104.9,"prep":47.9,"copy":13.9,"tex":8.9,"back":10.5,"wait":17.2,"refresh":10.6,"draw":2929,"pending":0,"dropped":156,"indirect":500,"own":3123,"budget":3367,"shared":4903,"scanMB":28.9},
    {"t":1797263404836,"rate":11.974769,"n":62,"dt":5.177553,"fps":8.8,"ms":113.5,"prep":40.3,"copy":11.9,"tex":3.8,"back":9.8,"wait":2.6,"refresh":9.6,"draw":3540,"pending":0,"dropped":106,"indirect":499,"own":3138,"budget":3359,"shared":4886,"scanMB":31.3},
    {"t":1797263409999,"rate":14.721227,"n":76,"dt":5.162613,"fps":15,"ms":66.6,"prep":52,"copy":16.2,"tex":4.3,"back":11.8,"wait":0.1,"refresh":12.6,"draw":3528,"pending":0,"dropped":100,"indirect":494,"own":3138,"budget":3367,"shared":4813,"scanMB":29.4},
    {"t":1797263415164,"rate":16.069588,"n":83,"dt":5.165036,"fps":15.9,"ms":62.9,"prep":45.4,"copy":13.4,"tex":3.8,"back":11,"wait":0,"refresh":10.6,"draw":3484,"pending":0,"dropped":88,"indirect":484,"own":3139,"budget":3351,"shared":4820,"scanMB":29.4},
    {"t":1797263420319,"rate":15.712077,"n":81,"dt":5.15527,"fps":15.9,"ms":63,"prep":49.4,"copy":15.3,"tex":4.1,"back":11.6,"wait":0.6,"refresh":11.8,"draw":3480,"pending":0,"dropped":88,"indirect":485,"own":3139,"budget":3350,"shared":4816,"scanMB":29.6},
    {"t":1797263425475,"rate":14.934614,"n":77,"dt":5.155808,"fps":15.5,"ms":64.6,"prep":46.5,"copy":14,"tex":3.9,"back":11.1,"wait":0,"refresh":11.1,"draw":3478,"pending":0,"dropped":88,"indirect":485,"own":3140,"budget":3367,"shared":4835,"scanMB":29.4},
    {"t":1797263430618,"rate":15.750092,"n":81,"dt":5.142827,"fps":14.9,"ms":67,"prep":52,"copy":16.2,"tex":4.2,"back":11.9,"wait":0,"refresh":12.5,"draw":3467,"pending":0,"dropped":88,"indirect":485,"own":3140,"budget":3351,"shared":4810,"scanMB":29.5},
    {"t":1797263435799,"rate":15.635384,"n":81,"dt":5.180557,"fps":16.2,"ms":61.6,"prep":46.9,"copy":14.4,"tex":3.7,"back":11.3,"wait":1.6,"refresh":11.4,"draw":3426,"pending":0,"dropped":92,"indirect":487,"own":3140,"budget":3367,"shared":4806,"scanMB":29.4},
    {"t":1797263440984,"rate":15.619284,"n":81,"dt":5.185897,"fps":15.5,"ms":64.4,"prep":49.1,"copy":14.7,"tex":4.1,"back":11.6,"wait":0,"refresh":11.7,"draw":3444,"pending":0,"dropped":91,"indirect":487,"own":3140,"budget":3367,"shared":4815,"scanMB":29.4},
    {"t":1797263446286,"rate":15.844058,"n":84,"dt":5.301672,"fps":16.2,"ms":61.6,"prep":46.8,"copy":13.6,"tex":4.4,"back":11.1,"wait":0,"refresh":10.9,"draw":3435,"pending":0,"dropped":88,"indirect":495,"own":3140,"budget":3367,"shared":4807,"scanMB":29.4},
    {"t":1797263451522,"rate":16.041519,"n":84,"dt":5.236412,"fps":16.4,"ms":60.8,"prep":45.7,"copy":13.7,"tex":3.7,"back":11.2,"wait":0,"refresh":10.7,"draw":3444,"pending":0,"dropped":90,"indirect":485,"own":3136,"budget":3367,"shared":4793,"scanMB":29.4},
    {"t":1797263456687,"rate":15.877251,"n":82,"dt":5.164622,"fps":16.2,"ms":61.6,"prep":47.3,"copy":13.8,"tex":3.8,"back":10.9,"wait":0,"refresh":10.9,"draw":3476,"pending":0,"dropped":88,"indirect":485,"own":3136,"budget":3367,"shared":4791,"scanMB":29},
    {"t":1797263461921,"rate":15.285875,"n":80,"dt":5.23359,"fps":16.1,"ms":62.3,"prep":45.1,"copy":13.7,"tex":3.6,"back":11.1,"wait":0,"refresh":10.5,"draw":3481,"pending":0,"dropped":93,"indirect":511,"own":3137,"budget":3367,"shared":4802,"scanMB":29.3},
    {"t":1797263467119,"rate":16.350833,"n":85,"dt":5.198512,"fps":16.5,"ms":60.5,"prep":45.4,"copy":14.1,"tex":3.6,"back":11.1,"wait":0,"refresh":11.2,"draw":3459,"pending":0,"dropped":88,"indirect":481,"own":3137,"budget":3367,"shared":4807,"scanMB":29.4},
    {"t":1797263472297,"rate":15.450207,"n":80,"dt":5.177924,"fps":15.1,"ms":66.3,"prep":50.2,"copy":14.1,"tex":4.1,"back":11.6,"wait":0,"refresh":11.6,"draw":3449,"pending":0,"dropped":88,"indirect":485,"own":3137,"budget":3367,"shared":4799,"scanMB":29.2},
    {"t":1797263477504,"rate":16.133422,"n":84,"dt":5.206583,"fps":16.4,"ms":61,"prep":44.7,"copy":13.2,"tex":3.6,"back":11.1,"wait":0,"refresh":10.4,"draw":3458,"pending":0,"dropped":88,"indirect":479,"own":3137,"budget":3367,"shared":4802,"scanMB":29.5},
    {"t":1797263482687,"rate":16.205495,"n":84,"dt":5.183427,"fps":16.4,"ms":61.2,"prep":43.3,"copy":13,"tex":3.5,"back":10.9,"wait":0,"refresh":10.1,"draw":3449,"pending":0,"dropped":88,"indirect":477,"own":3137,"budget":3367,"shared":4811,"scanMB":29.3},
    {"t":1797263487869,"rate":16.210805,"n":84,"dt":5.181729,"fps":16.1,"ms":62.1,"prep":43.7,"copy":12.5,"tex":3.5,"back":10.9,"wait":0.1,"refresh":10,"draw":3459,"pending":0,"dropped":88,"indirect":485,"own":3137,"budget":3367,"shared":4807,"scanMB":29.5},
    {"t":1797263493052,"rate":16.400702,"n":85,"dt":5.182705,"fps":16.7,"ms":60,"prep":46.1,"copy":13.5,"tex":3.6,"back":11.3,"wait":0,"refresh":10.8,"draw":3453,"pending":0,"dropped":88,"indirect":481,"own":3137,"budget":3367,"shared":4808,"scanMB":29.5}
  ],
  [
    {"t":1797268909404,"fps":9.4,"ms":106,"prep":42.3,"copy":13.2,"tex":4,"gpu":0.6,"back":13.1,"draw":3727,"dropped":126,"pending":0,"indirect":516,"n":45,"dt":5.48486,"rate":8.204403,"wait":5.9,"own":3036,"budget":3347,"shared":4896,"busy":70,"idle":31.5,"gpuWait":0.6,"heapWait":3.6,"refresh":11.1,"scanMB":31.3,"guard":9.8,"fills":1.2,"shaderFails":1,"ab":1},
    {"t":1797268914669,"fps":8.6,"ms":116.2,"prep":45.7,"copy":16.1,"tex":4.2,"gpu":0,"back":10.8,"draw":2166,"dropped":171,"pending":0,"indirect":516,"n":54,"dt":5.265693,"rate":10.25506,"wait":2,"own":3046,"budget":3367,"shared":4934,"busy":47,"idle":61.2,"gpuWait":0,"heapWait":3.6,"refresh":13.4,"scanMB":28.9,"guard":7.6,"fills":2.67,"shaderFails":1,"ab":2},
    {"t":1797268920216,"fps":5,"ms":199.3,"prep":72.4,"copy":27.3,"tex":5.8,"gpu":0,"back":13.7,"draw":4083,"dropped":140,"pending":0,"indirect":514,"n":39,"dt":5.546487,"rate":7.031478,"wait":15.5,"own":3060,"budget":3367,"shared":4933,"busy":38,"idle":123.1,"gpuWait":0,"heapWait":5.4,"refresh":23.3,"scanMB":30.1,"guard":9.7,"fills":1,"shaderFails":1,"ab":3},
    {"t":1797268925609,"fps":7.8,"ms":127.8,"prep":47.4,"copy":14.7,"tex":4.5,"gpu":1.3,"back":12,"draw":2881,"dropped":166,"pending":0,"indirect":516,"n":48,"dt":5.393497,"rate":8.899606,"wait":6.8,"own":3062,"budget":3367,"shared":4903,"busy":50,"idle":64.5,"gpuWait":1.3,"heapWait":4.6,"refresh":12.2,"scanMB":33.2,"guard":11.4,"fills":14.12,"shaderFails":1,"ab":3},
    {"t":1797268930665,"fps":12.8,"ms":78,"prep":52.9,"copy":17.9,"tex":3.5,"gpu":1.4,"back":15.3,"draw":4057,"dropped":132,"pending":0,"indirect":526,"n":59,"dt":5.055304,"rate":11.67091,"wait":0.3,"own":3064,"budget":3367,"shared":4931,"busy":95,"idle":3.7,"gpuWait":1.4,"heapWait":5.3,"refresh":15.1,"scanMB":30.2,"guard":8.3,"fills":23,"shaderFails":1,"ab":0},
    {"t":1797268935881,"fps":13.7,"ms":73.1,"prep":45.3,"copy":12.3,"tex":4.4,"gpu":0.9,"back":13.6,"draw":2696,"dropped":158,"pending":0,"indirect":529,"n":68,"dt":5.216379,"rate":13.035863,"wait":1.2,"own":3066,"budget":3367,"shared":4882,"busy":82,"idle":13.2,"gpuWait":0.9,"heapWait":4.9,"refresh":10.3,"scanMB":31.3,"guard":7.4,"fills":26.07,"shaderFails":1,"ab":1},
    {"t":1797268941141,"fps":13.5,"ms":74.1,"prep":46.2,"copy":12.9,"tex":4.2,"gpu":1.1,"back":13.1,"draw":2244,"dropped":138,"pending":0,"indirect":514,"n":74,"dt":5.259694,"rate":14.06926,"wait":0,"own":3069,"budget":3367,"shared":4743,"busy":81,"idle":13.7,"gpuWait":1.1,"heapWait":5.2,"refresh":10.3,"scanMB":31.5,"guard":6.1,"fills":12.93,"shaderFails":1,"ab":2},
    {"t":1797268946294,"fps":15,"ms":66.8,"prep":44.5,"copy":12.3,"tex":4.2,"gpu":2.3,"back":13.6,"draw":1962,"dropped":129,"pending":0,"indirect":513,"n":74,"dt":5.153467,"rate":14.359265,"wait":0,"own":3070,"budget":3367,"shared":4799,"busy":87,"idle":8.4,"gpuWait":2.3,"heapWait":4.3,"refresh":10,"scanMB":29.8,"guard":6.2,"fills":6,"shaderFails":1,"ab":3},
    {"t":1797268951683,"fps":7.3,"ms":137.6,"prep":57.9,"copy":21.1,"tex":4.9,"gpu":0,"back":16,"draw":3396,"dropped":112,"pending":0,"indirect":443,"n":50,"dt":5.389051,"rate":9.278071,"wait":24.1,"own":3070,"budget":3367,"shared":4812,"busy":50,"idle":68.6,"gpuWait":0,"heapWait":4.4,"refresh":16.3,"scanMB":29.5,"guard":6,"fills":0.75,"shaderFails":1,"ab":0},
    {"t":1797268956975,"fps":13.3,"ms":75.2,"prep":48.2,"copy":13.6,"tex":4.7,"gpu":0.4,"back":13.5,"draw":2767,"dropped":122,"pending":0,"indirect":507,"n":69,"dt":5.291933,"rate":13.038714,"wait":0,"own":3071,"budget":3367,"shared":4788,"busy":79,"idle":15.7,"gpuWait":0.4,"heapWait":4.8,"refresh":11.3,"scanMB":30.2,"guard":6.4,"fills":7.86,"shaderFails":1,"ab":1},
    {"t":1797268962122,"fps":12.4,"ms":80.5,"prep":51.5,"copy":15.7,"tex":5.3,"gpu":0.6,"back":14.5,"draw":3662,"dropped":142,"pending":0,"indirect":506,"n":67,"dt":5.146312,"rate":13.019032,"wait":0,"own":3072,"budget":3367,"shared":4790,"busy":86,"idle":11.7,"gpuWait":0.6,"heapWait":5,"refresh":12.5,"scanMB":30.5,"guard":6.5,"fills":17.69,"shaderFails":1,"ab":2},
    {"t":1797268967337,"fps":11.3,"ms":88.8,"prep":60.7,"copy":17.5,"tex":5.3,"gpu":0,"back":14.3,"draw":2905,"dropped":146,"pending":0,"indirect":520,"n":43,"dt":5.215405,"rate":8.244806,"wait":0,"own":3079,"budget":3367,"shared":4867,"busy":72,"idle":24.5,"gpuWait":0,"heapWait":5.5,"refresh":14.5,"scanMB":30.3,"guard":10.9,"fills":15.08,"shaderFails":1,"ab":2},
    {"t":1797268972553,"fps":11.6,"ms":86,"prep":54.4,"copy":17.7,"tex":5.4,"gpu":21.7,"back":14.5,"draw":4783,"dropped":129,"pending":0,"indirect":506,"n":54,"dt":5.216209,"rate":10.352346,"wait":0.8,"own":3079,"budget":3367,"shared":4884,"busy":98,"idle":1.9,"gpuWait":21.7,"heapWait":4.6,"refresh":12.8,"scanMB":29.8,"guard":8.3,"fills":23,"shaderFails":1,"ab":3},
    {"t":1797268977714,"fps":11.6,"ms":86.3,"prep":53.5,"copy":16.8,"tex":3.5,"gpu":19.6,"back":13.2,"draw":4932,"dropped":143,"pending":0,"indirect":506,"n":59,"dt":5.160605,"rate":11.432768,"wait":0,"own":3080,"budget":3367,"shared":4893,"busy":97,"idle":2.9,"gpuWait":19.6,"heapWait":6.2,"refresh":13.3,"scanMB":28.7,"guard":8,"fills":42.58,"shaderFails":1,"ab":0},
    {"t":1797268982972,"fps":13.6,"ms":73.3,"prep":48.2,"copy":14.3,"tex":5.3,"gpu":1,"back":12.4,"draw":2597,"dropped":111,"pending":0,"indirect":495,"n":61,"dt":5.25811,"rate":11.601127,"wait":0,"own":3080,"budget":3367,"shared":4867,"busy":79,"idle":15.5,"gpuWait":1,"heapWait":4.8,"refresh":11.7,"scanMB":30.1,"guard":8.5,"fills":6.5,"shaderFails":1,"ab":1},
    {"t":1797268988264,"fps":16.6,"ms":60.1,"prep":46,"copy":13.1,"tex":3.5,"gpu":1.7,"back":14.4,"draw":2005,"dropped":123,"pending":0,"indirect":476,"n":67,"dt":5.291879,"rate":12.660909,"wait":0,"own":3085,"budget":3367,"shared":4860,"busy":90,"idle":6.2,"gpuWait":1.7,"heapWait":5.2,"refresh":10.8,"scanMB":30,"guard":8.7,"fills":5.76,"shaderFails":1,"ab":2},
    {"t":1797268993484,"fps":11.6,"ms":86.2,"prep":63.4,"copy":20.1,"tex":4.2,"gpu":6.9,"back":15.5,"draw":4755,"dropped":118,"pending":0,"indirect":435,"n":66,"dt":5.220216,"rate":12.643155,"wait":0,"own":3088,"budget":3367,"shared":4906,"busy":99,"idle":0.6,"gpuWait":6.9,"heapWait":5.1,"refresh":16.5,"scanMB":28.5,"guard":8.5,"fills":44.75,"shaderFails":1,"ab":3},
    {"t":1797268998715,"fps":12.7,"ms":78.7,"prep":53.6,"copy":17.2,"tex":3.3,"gpu":12.4,"back":13.6,"draw":3158,"dropped":128,"pending":0,"indirect":452,"n":63,"dt":5.231366,"rate":12.042744,"wait":0,"own":3089,"budget":3367,"shared":4879,"busy":94,"idle":4.5,"gpuWait":12.4,"heapWait":5.5,"refresh":13.7,"scanMB":30.3,"guard":10,"fills":39.54,"shaderFails":1,"ab":0},
    {"t":1797269003895,"fps":12,"ms":83.7,"prep":64.4,"copy":19.8,"tex":5.4,"gpu":0,"back":17,"draw":3376,"dropped":125,"pending":0,"indirect":503,"n":61,"dt":5.179629,"rate":11.776905,"wait":1.4,"own":3092,"budget":3367,"shared":4904,"busy":79,"idle":17.7,"gpuWait":0,"heapWait":6.2,"refresh":16,"scanMB":30,"guard":12.1,"fills":8.75,"shaderFails":1,"ab":0},
    {"t":1797269009102,"fps":13.5,"ms":74.2,"prep":45.4,"copy":13.7,"tex":3,"gpu":18.8,"back":10.4,"draw":2651,"dropped":102,"pending":0,"indirect":515,"n":61,"dt":5.207364,"rate":11.71418,"wait":0.2,"own":3093,"budget":3367,"shared":4889,"busy":98,"idle":1.3,"gpuWait":18.8,"heapWait":3.9,"refresh":11.2,"scanMB":31.2,"guard":9.7,"fills":29.14,"shaderFails":1,"ab":1},
    {"t":1797269014304,"fps":12.3,"ms":81.4,"prep":52.1,"copy":14.3,"tex":4.1,"gpu":8.1,"back":13.2,"draw":1829,"dropped":213,"pending":0,"indirect":433,"n":69,"dt":5.202074,"rate":13.26394,"wait":2.7,"own":3090,"budget":3367,"shared":4744,"busy":82,"idle":14.3,"gpuWait":8.1,"heapWait":7.4,"refresh":11.9,"scanMB":28.9,"guard":9.6,"fills":3.85,"shaderFails":1,"ab":2},
    {"t":1797269019427,"fps":12.9,"ms":77.7,"prep":44.6,"copy":12.6,"tex":2.7,"gpu":23.2,"back":14.1,"draw":1862,"dropped":161,"pending":0,"indirect":412,"n":74,"dt":5.122833,"rate":14.445132,"wait":0,"own":3100,"budget":3367,"shared":4699,"busy":92,"idle":5.8,"gpuWait":23.2,"heapWait":4.8,"refresh":10.5,"scanMB":30,"guard":6.3,"fills":3.15,"shaderFails":1,"ab":3},
    {"t":1797269025209,"fps":6.4,"ms":156,"prep":42.2,"copy":11.7,"tex":1.8,"gpu":13,"back":15.2,"draw":2152,"dropped":122,"pending":2,"indirect":345,"n":59,"dt":5.781824,"rate":10.204392,"wait":16.7,"own":3121,"budget":3367,"shared":4727,"busy":42,"idle":90.2,"gpuWait":13,"heapWait":3.5,"refresh":10,"scanMB":26.8,"guard":5.8,"fills":3.33,"shaderFails":1,"ab":0},
    {"t":1797269030342,"fps":8.9,"ms":112.5,"prep":42.2,"copy":12,"tex":2.5,"gpu":2.4,"back":13.5,"draw":2885,"dropped":153,"pending":0,"indirect":303,"n":42,"dt":5.133136,"rate":8.182133,"wait":2.8,"own":3127,"budget":3367,"shared":4862,"busy":58,"idle":47.2,"gpuWait":2.4,"heapWait":3.8,"refresh":10.9,"scanMB":26.1,"guard":15.1,"fills":2.89,"shaderFails":1,"ab":1},
    {"t":1797269035619,"fps":8.1,"ms":123.6,"prep":43.7,"copy":12.4,"tex":8.7,"gpu":0.7,"back":9.4,"draw":2556,"dropped":170,"pending":0,"indirect":467,"n":32,"dt":5.276527,"rate":6.064595,"wait":7.1,"own":3127,"budget":3367,"shared":4943,"busy":49,"idle":62.5,"gpuWait":0.7,"heapWait":3.4,"refresh":9.5,"scanMB":28.8,"guard":17.5,"fills":14.11,"shaderFails":1,"ab":2},
    {"t":1797269040985,"fps":13.5,"ms":73.9,"prep":46.7,"copy":13.4,"tex":4.9,"gpu":0,"back":11.6,"draw":3238,"dropped":119,"pending":0,"indirect":506,"n":61,"dt":5.366489,"rate":11.366836,"wait":9,"own":3122,"budget":3367,"shared":4834,"busy":72,"idle":20.4,"gpuWait":0,"heapWait":5,"refresh":10.5,"scanMB":31.3,"guard":6.7,"fills":10.93,"shaderFails":1,"ab":3},
    {"t":1797269046172,"fps":14.7,"ms":68.3,"prep":51.4,"copy":15.2,"tex":4.7,"gpu":0,"back":11.6,"draw":3592,"dropped":95,"pending":0,"indirect":506,"n":58,"dt":5.186699,"rate":11.18245,"wait":2.8,"own":3138,"budget":3351,"shared":4816,"busy":86,"idle":9.2,"gpuWait":0,"heapWait":5.7,"refresh":12,"scanMB":29.3,"guard":8.1,"fills":6.93,"shaderFails":1,"ab":0},
    {"t":1797269051334,"fps":15.5,"ms":64.7,"prep":49.3,"copy":14.8,"tex":4,"gpu":0.1,"back":11.4,"draw":3522,"dropped":88,"pending":0,"indirect":502,"n":78,"dt":5.162473,"rate":15.109038,"wait":0,"own":3138,"budget":3367,"shared":4755,"busy":91,"idle":5.7,"gpuWait":0.1,"heapWait":4.6,"refresh":11.6,"scanMB":29.4,"guard":5.9,"fills":19.44,"shaderFails":1,"ab":0},
    {"t":1797269056596,"fps":15,"ms":66.6,"prep":50.3,"copy":15.3,"tex":4.1,"gpu":0,"back":12.2,"draw":3578,"dropped":87,"pending":0,"indirect":506,"n":79,"dt":5.261874,"rate":15.013662,"wait":0.2,"own":3138,"budget":3367,"shared":4747,"busy":90,"idle":6.5,"gpuWait":0,"heapWait":5.3,"refresh":11.9,"scanMB":29.3,"guard":5.8,"fills":4.5,"shaderFails":1,"ab":1},
    {"t":1797269061797,"fps":15.3,"ms":65.2,"prep":49.5,"copy":14.8,"tex":4.1,"gpu":0,"back":11.3,"draw":3559,"dropped":87,"pending":0,"indirect":506,"n":79,"dt":5.200602,"rate":15.190549,"wait":0,"own":3138,"budget":3367,"shared":4741,"busy":94,"idle":3.8,"gpuWait":0,"heapWait":4.6,"refresh":11.6,"scanMB":29.4,"guard":5.6,"fills":0,"shaderFails":1,"ab":2},
    {"t":1797269067024,"fps":13.5,"ms":74.3,"prep":49.9,"copy":15.1,"tex":3.3,"gpu":0.6,"back":12.4,"draw":3478,"dropped":88,"pending":0,"indirect":469,"n":72,"dt":5.226804,"rate":13.775148,"wait":0,"own":3138,"budget":3367,"shared":4737,"busy":83,"idle":12.8,"gpuWait":0.6,"heapWait":4.2,"refresh":12,"scanMB":29.1,"guard":6.3,"fills":0,"shaderFails":1,"ab":3},
    {"t":1797269072183,"fps":14.6,"ms":68.5,"prep":51.6,"copy":15.6,"tex":4.2,"gpu":1.1,"back":11.9,"draw":3510,"dropped":87,"pending":0,"indirect":492,"n":75,"dt":5.159712,"rate":14.535695,"wait":0,"own":3139,"budget":3367,"shared":4729,"busy":90,"idle":6.7,"gpuWait":1.1,"heapWait":4.8,"refresh":12.2,"scanMB":29.5,"guard":5.5,"fills":0.13,"shaderFails":1,"ab":0},
    {"t":1797269077467,"fps":15.1,"ms":66.1,"prep":50.2,"copy":14.5,"tex":4.4,"gpu":0,"back":12.2,"draw":3479,"dropped":91,"pending":0,"indirect":491,"n":79,"dt":5.283719,"rate":14.95159,"wait":0.2,"own":3139,"budget":3367,"shared":4730,"busy":92,"idle":5.2,"gpuWait":0,"heapWait":5.5,"refresh":11.5,"scanMB":29.3,"guard":5.7,"fills":0.19,"shaderFails":1,"ab":1},
    {"t":1797269082619,"fps":14.4,"ms":69.3,"prep":50.8,"copy":15,"tex":4.4,"gpu":0.6,"back":11.4,"draw":3458,"dropped":90,"pending":0,"indirect":482,"n":76,"dt":5.151682,"rate":14.752463,"wait":0,"own":3139,"budget":3367,"shared":4736,"busy":89,"idle":7.4,"gpuWait":0.6,"heapWait":4.9,"refresh":11.9,"scanMB":29.1,"guard":5.7,"fills":0,"shaderFails":1,"ab":2},
    {"t":1797269087781,"fps":15.8,"ms":63.1,"prep":48.2,"copy":14.3,"tex":3.8,"gpu":0.3,"back":11.5,"draw":3475,"dropped":97,"pending":0,"indirect":499,"n":79,"dt":5.162008,"rate":15.304122,"wait":0,"own":3139,"budget":3367,"shared":4737,"busy":96,"idle":2.7,"gpuWait":0.3,"heapWait":4.5,"refresh":11.3,"scanMB":29.4,"guard":5.5,"fills":0,"shaderFails":1,"ab":2},
    {"t":1797269092873,"fps":15.7,"ms":63.8,"prep":47.9,"copy":14.1,"tex":3.9,"gpu":0.9,"back":11.5,"draw":3447,"dropped":87,"pending":0,"indirect":485,"n":76,"dt":5.091942,"rate":14.925543,"wait":0,"own":3135,"budget":3367,"shared":4729,"busy":95,"idle":3.4,"gpuWait":0.9,"heapWait":4,"refresh":11.2,"scanMB":29.3,"guard":5.3,"fills":0,"shaderFails":1,"ab":3},
    {"t":1797269097970,"fps":13.5,"ms":73.8,"prep":57.9,"copy":17.4,"tex":4.7,"gpu":0,"back":12.9,"draw":3426,"dropped":91,"pending":0,"indirect":499,"n":77,"dt":5.097297,"rate":15.106045,"wait":0,"own":3135,"budget":3367,"shared":4734,"busy":83,"idle":12.9,"gpuWait":0,"heapWait":5.7,"refresh":13.6,"scanMB":29.1,"guard":5.5,"fills":0,"shaderFails":1,"ab":0},
    {"t":1797269103107,"fps":16.2,"ms":61.7,"prep":49.2,"copy":14.8,"tex":3.8,"gpu":2.2,"back":11.6,"draw":3466,"dropped":96,"pending":0,"indirect":492,"n":79,"dt":5.136503,"rate":15.380114,"wait":0,"own":3135,"budget":3367,"shared":4737,"busy":99,"idle":0.6,"gpuWait":2.2,"heapWait":4.5,"refresh":11.6,"scanMB":29.3,"guard":5.6,"fills":0,"shaderFails":1,"ab":1},
    {"t":1797269108266,"fps":13.7,"ms":72.8,"prep":54,"copy":15.9,"tex":4.8,"gpu":0,"back":12.3,"draw":3493,"dropped":92,"pending":0,"indirect":499,"n":78,"dt":5.159342,"rate":15.118207,"wait":0,"own":3135,"budget":3367,"shared":4729,"busy":83,"idle":12.3,"gpuWait":0,"heapWait":5.9,"refresh":12.5,"scanMB":29.2,"guard":5.6,"fills":0,"shaderFails":1,"ab":2},
    {"t":1797269113512,"fps":15.5,"ms":64.7,"prep":49.9,"copy":14.4,"tex":4.1,"gpu":0,"back":11.9,"draw":3457,"dropped":88,"pending":0,"indirect":485,"n":81,"dt":5.246527,"rate":15.438785,"wait":0,"own":3135,"budget":3367,"shared":4721,"busy":93,"idle":4.6,"gpuWait":0,"heapWait":5.1,"refresh":11.5,"scanMB":29.1,"guard":5.4,"fills":0,"shaderFails":1,"ab":3},
    {"t":1797269118689,"fps":16.3,"ms":61.4,"prep":48.2,"copy":14.2,"tex":3.9,"gpu":2.1,"back":11.3,"draw":3447,"dropped":87,"pending":0,"indirect":485,"n":77,"dt":5.176586,"rate":14.874668,"wait":0,"own":3135,"budget":3367,"shared":4722,"busy":97,"idle":1.8,"gpuWait":2.1,"heapWait":4.6,"refresh":11,"scanMB":29.4,"guard":5.7,"fills":0,"shaderFails":1,"ab":0},
    {"t":1797269123892,"fps":14.7,"ms":68,"prep":53,"copy":15.9,"tex":4.4,"gpu":0,"back":12.3,"draw":3476,"dropped":88,"pending":0,"indirect":497,"n":81,"dt":5.203003,"rate":15.567933,"wait":0,"own":3135,"budget":3367,"shared":4722,"busy":90,"idle":6.9,"gpuWait":0,"heapWait":5.6,"refresh":12.6,"scanMB":29.5,"guard":5.6,"fills":0,"shaderFails":1,"ab":1},
    {"t":1797269128969,"fps":15.9,"ms":62.9,"prep":49,"copy":14.4,"tex":4.1,"gpu":0.3,"back":11.9,"draw":3444,"dropped":87,"pending":0,"indirect":488,"n":80,"dt":5.077082,"rate":15.757083,"wait":0,"own":3135,"budget":3358,"shared":4726,"busy":96,"idle":2.4,"gpuWait":0.3,"heapWait":4.6,"refresh":11.7,"scanMB":29.3,"guard":5.2,"fills":0,"shaderFails":1,"ab":1},
    {"t":1797269134083,"fps":14.5,"ms":69,"prep":52.3,"copy":15.7,"tex":4.4,"gpu":0.2,"back":12.1,"draw":3430,"dropped":97,"pending":0,"indirect":499,"n":76,"dt":5.113961,"rate":14.861279,"wait":0,"own":3135,"budget":3367,"shared":4729,"busy":88,"idle":8.5,"gpuWait":0.2,"heapWait":4.8,"refresh":12.4,"scanMB":29.5,"guard":5.6,"fills":0,"shaderFails":1,"ab":2},
    {"t":1797269139223,"fps":15.8,"ms":63.3,"prep":49.9,"copy":15.1,"tex":3.9,"gpu":0.5,"back":11.4,"draw":3438,"dropped":92,"pending":0,"indirect":499,"n":80,"dt":5.139964,"rate":15.564311,"wait":0,"own":3135,"budget":3367,"shared":4737,"busy":95,"idle":3.3,"gpuWait":0.5,"heapWait":5.5,"refresh":11.6,"scanMB":29.1,"guard":5.6,"fills":0,"shaderFails":1,"ab":3},
    {"t":1797269144407,"fps":14.8,"ms":67.5,"prep":51.1,"copy":14.9,"tex":4.3,"gpu":0,"back":11.6,"draw":3516,"dropped":88,"pending":0,"indirect":497,"n":76,"dt":5.183919,"rate":14.660723,"wait":0,"own":3135,"budget":3367,"shared":4737,"busy":91,"idle":6.4,"gpuWait":0,"heapWait":4.7,"refresh":11.7,"scanMB":29.7,"guard":5.5,"fills":0,"shaderFails":1,"ab":0},
    {"t":1797269149621,"fps":14.2,"ms":70.6,"prep":53.7,"copy":15.4,"tex":4.5,"gpu":0,"back":12.4,"draw":3421,"dropped":87,"pending":0,"indirect":485,"n":78,"dt":5.214138,"rate":14.959328,"wait":0,"own":3135,"budget":3367,"shared":4739,"busy":85,"idle":10.5,"gpuWait":0,"heapWait":5.5,"refresh":12.5,"scanMB":29.1,"guard":5.5,"fills":0,"shaderFails":1,"ab":1},
    {"t":1797269154774,"fps":15.5,"ms":64.7,"prep":48.3,"copy":14.4,"tex":3.9,"gpu":0.9,"back":11.7,"draw":3497,"dropped":87,"pending":0,"indirect":485,"n":76,"dt":5.152988,"rate":14.748724,"wait":0,"own":3135,"budget":3367,"shared":4729,"busy":93,"idle":4.2,"gpuWait":0.9,"heapWait":4,"refresh":11.6,"scanMB":29.4,"guard":5.6,"fills":0,"shaderFails":1,"ab":2},
    {"t":1797269159956,"fps":14.6,"ms":68.4,"prep":52.7,"copy":15.7,"tex":4.5,"gpu":0,"back":12.3,"draw":3444,"dropped":92,"pending":0,"indirect":499,"n":79,"dt":5.18189,"rate":15.245403,"wait":0,"own":3135,"budget":3367,"shared":4736,"busy":88,"idle":8.2,"gpuWait":0,"heapWait":4.9,"refresh":12.6,"scanMB":29.2,"guard":5.6,"fills":0,"shaderFails":1,"ab":3},
    {"t":1797269165141,"fps":15.5,"ms":64.4,"prep":48.9,"copy":14.5,"tex":4,"gpu":0.5,"back":11.5,"draw":3452,"dropped":88,"pending":0,"indirect":485,"n":82,"dt":5.185559,"rate":15.813146,"wait":0,"own":3135,"budget":3367,"shared":4736,"busy":94,"idle":4,"gpuWait":0.5,"heapWait":4.7,"refresh":11.3,"scanMB":29.3,"guard":5.3,"fills":0,"shaderFails":1,"ab":3},
    {"t":1797269170314,"fps":15.3,"ms":65.2,"prep":49,"copy":15.2,"tex":3.9,"gpu":1,"back":11.9,"draw":3500,"dropped":88,"pending":0,"indirect":485,"n":78,"dt":5.172316,"rate":15.080285,"wait":0,"own":3135,"budget":3367,"shared":4736,"busy":94,"idle":4.2,"gpuWait":1,"heapWait":4.3,"refresh":12,"scanMB":29.5,"guard":5.4,"fills":0,"shaderFails":1,"ab":0},
    {"t":1797269175498,"fps":15.3,"ms":65.3,"prep":48.5,"copy":13.9,"tex":4.2,"gpu":0,"back":11.4,"draw":3463,"dropped":88,"pending":0,"indirect":485,"n":77,"dt":5.184019,"rate":14.853341,"wait":0,"own":3135,"budget":3367,"shared":4733,"busy":92,"idle":5.3,"gpuWait":0,"heapWait":5,"refresh":11.1,"scanMB":29.3,"guard":5.6,"fills":0,"shaderFails":1,"ab":1},
    {"t":1797269180606,"fps":15.5,"ms":64.4,"prep":48.7,"copy":14.8,"tex":4.2,"gpu":2.3,"back":11.2,"draw":3496,"dropped":88,"pending":0,"indirect":485,"n":78,"dt":5.108379,"rate":15.269032,"wait":0,"own":3135,"budget":3367,"shared":4775,"busy":94,"idle":3.8,"gpuWait":2.3,"heapWait":4.5,"refresh":11.4,"scanMB":29.4,"guard":5.6,"fills":0,"shaderFails":1,"ab":2},
    {"t":1797269185799,"fps":16.1,"ms":62.3,"prep":49.6,"copy":15,"tex":3.7,"gpu":1.7,"back":11.6,"draw":3486,"dropped":93,"pending":0,"indirect":497,"n":81,"dt":5.192903,"rate":15.598212,"wait":0,"own":3135,"budget":3367,"shared":4762,"busy":98,"idle":1,"gpuWait":1.7,"heapWait":5.2,"refresh":11.6,"scanMB":29.3,"guard":5.4,"fills":0,"shaderFails":1,"ab":3},
    {"t":1797269191032,"fps":15.8,"ms":63.3,"prep":48.5,"copy":14.3,"tex":4,"gpu":1.3,"back":11.5,"draw":3523,"dropped":87,"pending":0,"indirect":485,"n":84,"dt":5.233114,"rate":16.051628,"wait":0,"own":3135,"budget":3367,"shared":4761,"busy":96,"idle":2.4,"gpuWait":1.3,"heapWait":5,"refresh":11.3,"scanMB":29.3,"guard":5.1,"fills":0,"shaderFails":1,"ab":0},
    {"t":1797269196159,"fps":15.4,"ms":64.7,"prep":50,"copy":14.8,"tex":4,"gpu":1,"back":11.5,"draw":3502,"dropped":87,"pending":0,"indirect":485,"n":81,"dt":5.127099,"rate":15.798408,"wait":0,"own":3135,"budget":3367,"shared":4756,"busy":95,"idle":3.3,"gpuWait":1,"heapWait":4.6,"refresh":11.6,"scanMB":29.3,"guard":5.1,"fills":0,"shaderFails":1,"ab":1},
    {"t":1797269201342,"fps":15.5,"ms":64.5,"prep":49.4,"copy":14.6,"tex":4,"gpu":0.5,"back":11.4,"draw":3540,"dropped":87,"pending":0,"indirect":503,"n":78,"dt":5.182977,"rate":15.049266,"wait":0,"own":3135,"budget":3367,"shared":4750,"busy":94,"idle":3.6,"gpuWait":0.5,"heapWait":5.2,"refresh":11.3,"scanMB":29.3,"guard":5.1,"fills":0,"shaderFails":1,"ab":1},
    {"t":1797269206561,"fps":15.3,"ms":65.5,"prep":49.4,"copy":14.6,"tex":4.1,"gpu":0.1,"back":11.5,"draw":3483,"dropped":89,"pending":0,"indirect":485,"n":79,"dt":5.218201,"rate":15.139317,"wait":0,"own":3135,"budget":3367,"shared":4745,"busy":93,"idle":4.5,"gpuWait":0.1,"heapWait":5.2,"refresh":11.8,"scanMB":29.4,"guard":5.4,"fills":0,"shaderFails":1,"ab":2},
    {"t":1797269211795,"fps":16.5,"ms":60.7,"prep":46.9,"copy":13.2,"tex":3.7,"gpu":3,"back":10.8,"draw":3439,"dropped":91,"pending":0,"indirect":476,"n":82,"dt":5.234034,"rate":15.666692,"wait":0.1,"own":3135,"budget":3367,"shared":4741,"busy":99,"idle":0.6,"gpuWait":3,"heapWait":4.9,"refresh":10.4,"scanMB":29.2,"guard":4.8,"fills":0,"shaderFails":1,"ab":3},
    {"t":1797269216996,"fps":15.9,"ms":63,"prep":47.9,"copy":13.7,"tex":3.8,"gpu":1.1,"back":11,"draw":3486,"dropped":88,"pending":0,"indirect":518,"n":82,"dt":5.200961,"rate":15.766317,"wait":0,"own":3135,"budget":3367,"shared":4746,"busy":96,"idle":2.6,"gpuWait":1.1,"heapWait":5.5,"refresh":10.9,"scanMB":29.4,"guard":5.3,"fills":0,"shaderFails":1,"ab":null}
  ]
];
const sample = i => ({rows:demo[i],pulse:null});
let source=sample(0), name='Ejemplo · sin indicadores de cola', ref=demo[1], refName='Ejemplo · con indicadores',
    mode='example', cursor=null, target=20, feed=null, gpu=null, seen=0, liveHandle=null, generation=0;
const isReader=location.protocol==='file:' && /\/victory-monitor-[a-f\d]{32}\//i.test(location.pathname);
function text(id,v){$(id).textContent=v}
function message(s){text('message',s)}
function reset(label,kind,p=new VictoryParser()){
  generation++; liveHandle=null; gpu=null; seen=0; cursor=null; nvHistory=[];
  $('scene').value='';
  if(kind!=='example')$('preset').value='';
  source=p; name=label; mode=kind;
  if(ref===demo[1]||ref[0]===demo[0][0]){ref=[];refName=''}
  message('');render();
}
function status(){
  let recent=seen>0 && Date.now()-seen<8000;
  let age=(Date.now()-(source.pulse?.t??source.rows.at(-1)?.t??0))/1000;
  let active=recent && age>=-3 && age<14;
  text('state',mode==='example'?'Ejemplo guardado':mode==='file'?'Archivo':active?'En vivo':recent?'Registro sin novedades':'Sin señal');
  $('state').classList.toggle('active',active);
  text('when',time(source.pulse?.t??source.rows.at(-1)?.t));
  $('resume').hidden=!isReader||mode==='feed';
  if(gpu && Date.now()-gpu.t>8000){gpu=null;sensors()}
}
function sensors(gpu=deviceAt(cursor)){
  text('nvTime',gpu ? time(gpu.t) : '');
  let node=$('sensors'); node.replaceChildren();
  if(!gpu){node.textContent='Sin lectura de NVIDIA. El motor y la tarjeta se miden por separado.';return}
  const {util,gpuUsed,gpuTotal,clock,temp,power}=gpu;
  for(const [title,v,unit,max] of [
    ['Uso de GPU',util,'%',100],['VRAM del equipo',gpuUsed,' / '+f(gpuTotal,0)+' MiB',gpuTotal],
    ['Reloj',clock,' MHz'],['Temperatura',temp,' °C'],['Consumo',power,' W']]){
    let row=document.createElement('div');row.className='sensor';
    row.innerHTML='<div><span>'+title+'</span><b>'+f(v,unit===' W'?1:0)+(num(v)?unit:'')+'</b></div>';
    if(num(max)&&num(v)&&max>0){
      let m=document.createElement('meter');m.min=0;m.max=max;m.value=v;m.setAttribute('aria-label',title);row.append(m);
    }
    node.append(row);
  }
}
// Keep device readings separate from engine statistics. At a historical
// cursor, only pair samples within the two-second polling period plus jitter.
let nvHistory=[];
function deviceAt(t,exact=false){
  if(!exact&&cursor===null)return gpu;
  let best=null;
  for(const s of nvHistory){
    if(Math.abs(s.t-t)<=2500 && (!best||Math.abs(s.t-t)<Math.abs(best.t-t)))best=s;
  }
  return best;
}
function frameMs(r){
  if(num(r?.rate))return r.rate>0?1000/r.rate:null;
  return r?.ms??null;
}
function pct(v,b){return num(v)&&b>0?100*v/b:null}
function rail(amount,limit,color,mark){
  const w=Math.max(0,Math.min(100,pct(amount,limit)??0));
  return '<div class="rail"><i style="background:'+color+';width:'+w+'%"></i>'+
    (num(mark)?'<b style="left:'+pct(mark,limit)+'%"></b>':'')+'</div>';
}
function tile(title,v,unit,hint,amount,max,color){
  return '<div class="tile"><span>'+title+'</span><strong style="color:'+color+'">'+v+
      '<small>'+unit+'</small></strong>'+rail(amount,max,color)+'<small>'+hint+'</small></div>';
}
function headline(row){
  let end=row??source.rows.at(-1)??{};
  let live=cursor===null&&source.pulse&&source.pulse.t>=(end.t??0)?source.pulse:end;
  let fps=live.rate??live.fps,ms=frameMs(live),ratio=pct(fps,target),mem=pct(end.own,end.budget);
  let budget=1000/target, delta=ms-budget, ok=num(ms)&&delta<=0;
  $('tiles').innerHTML=
    tile(cursor!==null?'Selección':source.pulse===live?'Pulso del motor':'Última lectura',f(fps,2),'FPS',
      num(ratio)?f(ratio,1)+' % de la meta · '+f(target,0)+' FPS':'Sin tasa disponible',fps,target,'var(--mint)')+
    tile('Tiempo por cuadro',f(ms),'ms',num(ms)?f(Math.abs(delta))+' ms '+(ok?'de margen':'sobre la meta'):'Meta de '+f(budget)+' ms',ms,budget,ok?'var(--mint)':'var(--gold)')+
    tile('VRAM del motor',f(end.own,0),'MiB',num(mem)?f(mem,1)+' % de '+f(end.budget,0)+' MiB':'Presupuesto sin medir',end.own,end.budget,mem>=95?'var(--rose)':'var(--blue)')+
    tile('Preparación',f(live.prep),'ms','Retorno a CPU '+f(live.back)+' ms',live.prep,budget,'var(--lilac)');
}
const tasks=[
  ['prep','Preparación','#baabff'],['copy','↳ Copias','#9588ed'],['tex','↳ Texturas','#9588ed'],
  ['back','Retorno a CPU','#77c4ff'],['wait','Pipelines','#ffc17b'],['gpuWait','Espera de GPU','#76e3bf']
];
function distribution(rows){
  const ms=rows.map(frameMs),sorted=ms.filter(num).sort((a,b)=>a-b);
  const q=p=>sorted[Math.ceil(sorted.length*p)-1]??null;
  const peak=q(1),worst=peak===null?-1:ms.indexOf(peak);
  const valid=rows.filter(r=>num(r.rate)&&num(r.n)&&r.dt>0);
  const sec=valid.reduce((s,r)=>s+r.dt,0),count=valid.reduce((s,r)=>s+r.n,0);
  return {ms,worst,peak,median:q(.5),p90:q(.9),sec,count,mean:sec?count/sec:null,
    met:valid.filter(r=>r.rate>=target).length,total:valid.length};
}
function heatColor(ms){
  return !num(ms)?'#415067':ms<=1000/target?'#67e6bf':ms<=1250/target?'#77c4ff':ms<=1500/target?'#ffc17b':'#ff8293';
}
function analysis(rows,refs,i){
  const r=rows[i]||{},d=distribution(rows),b=distribution(refs.filter(Boolean));
  let budget=1000/target,limit=Math.max(budget,...tasks.map(([key])=>r[key]).filter(num))*1.04;
  text('costTime',time(r.t)+' · ms');
  $('costBars').innerHTML=tasks.map(([k,label,c])=>
    '<div class="task"><span>'+label+'</span>'+rail(r[k],limit,c,budget)+'<b>'+f(r[k])+'</b></div>').join('');
  text('reading','Marca vertical a '+f(budget)+' ms. Las tareas se solapan. Las copias y texturas ya se incluyen en preparación.');
  $('heat').innerHTML=d.ms.map((v,j)=>'<button data-index="'+j+'" aria-pressed="'+(i===j)+'" title="'+time(rows[j].t)+' · '+f(v)+' ms" aria-label="Intervalo '+(j+1)+'" style="background:'+heatColor(v)+'"></button>').join('');
  $('worst').disabled=d.worst<0;
  $('worst').onclick=()=>{if(d.worst>=0)choose(d.worst)};
  text('spanInfo','Media por cuadro · '+(rows.some(x=>!num(x.rate))?'incluye tasas anunciadas':'intervalos medidos'));
  $('bands').innerHTML=[1,1.25,1.5,2].map((m,j)=>
    '<span><i style="background:'+heatColor(budget*(m-.01))+'"></i>'+
      (j===3?'&gt; ':'≤ ')+f(budget*Math.min(1.5,m))+' ms</span>').join('');
  const previous=refs[i]??rows[i-1];
  let notes='';
  if(previous){
    const gap=key=>num(r[key])&&num(previous[key])?r[key]-previous[key]:null;
    const changes=tasks.filter(([k])=>num(gap(k))).sort(([a],[b])=>Math.abs(gap(b))-Math.abs(gap(a)));
    const [key,label]=changes[0]??[],delta=gap(key),rate=gap('rate');
    if(num(rate)&&num(delta))notes='Frente '+(refs[i]?'a la referencia':'al intervalo anterior')+
      ' a las '+time(previous.t)+'  ·  '+(rate>0?'+':'')+f(rate,2)+' FPS  ·  Mayor cambio de tiempo en '+
      label.replace('↳ ','').toLowerCase()+' ('+(delta>0?'+':'')+f(delta)+' ms).';
  }
  if(num(r.idle))notes+='  Cola sin trabajo de VIctory durante '+f(r.idle)+' ms por cuadro.';
  text('contrast',notes);
  let change=num(d.mean)&&b.mean>0&&d.total===b.total&&d.total===rows.length?100*(d.mean/b.mean-1):null;
  const stats=[
    ['Mediana',f(d.median)+' ms'],['P90',f(d.p90)+' ms'],
    ['Mayor demora · '+time(rows[d.worst]?.t),f(d.peak)+' ms'],
    ['Intervalos en meta',d.total?f(100*d.met/d.total,1)+' %':'—'],
    ['FPS medios vs. ref.',num(change)?(change>0?'+':'')+f(change,2)+' %':'—']
  ];
  $('stats').innerHTML=stats.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('');
  text('average',d.sec?'Media de '+f(d.mean,2)+' FPS en '+f(d.sec)+' s · '+d.met+' de '+d.total+' intervalos en meta':'Faltan contadores para calcular la media ponderada');
}
function values(a,key){return a.map(r=>key==='rate'?r.rate??r.fps:r[key])}
function render(){
  status();
  text('series',name);
  let a=source.rows.slice(-60), n=a.length, b=ref.slice(-n);
  if(!n)b=[];
  while(b.length<n)b.unshift(null);
  let i=cursor===null?n-1:a.findIndex(r=>r.t===cursor);
  if(i<0&&n){cursor=null;i=n-1}
  headline(a[i]);sensors();analysis(a,b,i);
  $('cursor').disabled=n<2;$('cursor').max=Math.max(0,n-1);$('cursor').value=Math.max(i,0);
  const key=$('metric').value,fmt=fields.find(t=>t[0]===key)[2];
  let y1=values(a,key),y2=values(b.map(v=>v||{}),key);
  const aim=key==='rate'?target:key==='ms'?1000/target:null;
  const high=Math.max(1,...y1.filter(num),...y2.filter(num),aim??0);
  let top=Math.ceil(high*1.08*10)/10;
  const x=j=>n<=1?548:58+j*975/(n-1), y=v=>191-v*179/top;
  let svg='<defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#65e2bd" stop-opacity=".23"/><stop offset="1" stop-color="#65e2bd" stop-opacity=".01"/></linearGradient></defs>';
  for(let j=1;j<n;j++)if(num(y1[j])&&num(y1[j-1]))
    svg+='<path d="M'+x(j-1)+' 191V'+y(y1[j-1])+'L'+x(j)+' '+y(y1[j])+'V191Z" fill="url(#shade)"/>';
  for(let j=0;j<=4;j++){
    let h=j*top/4,v=y(h);
    svg+='<path d="M58 '+v+'H1033" stroke="#283647"/><text x="49" y="'+(v+4)+'" text-anchor="end">'+f(h,top>60?0:1)+'</text>';
  }
  if(aim!==null)svg+='<path d="M58 '+y(aim)+'H1033" stroke="#f8be72" stroke-width="1.5" stroke-dasharray="6 5"/>';
  for(let [vals,color] of [[y2,'#88b8ff'],[y1,'#65e2bd']]){
    let d='',dots='';
    for(let j=0;j<n;j++)if(num(vals[j])){
      d+=(num(vals[j-1])?'L':'M')+x(j)+' '+y(vals[j]);
      dots+='<circle cx="'+x(j)+'" cy="'+y(vals[j])+'" r="'+(i===j?5:2.1)+'" fill="'+color+'"/>';
    }
    if(d)svg+='<path stroke-width="2.3" stroke-linejoin="round" stroke="'+color+'" fill="none" d="'+d+'"/>'+dots;
  }
  if(n){
    svg+='<path d="M'+x(i)+' 10V191" stroke="#c6d1df" stroke-dasharray="3 5"/>';
    for(let j of new Set([0,Math.floor(n/2),n-1]))if(j===0||n>2||j===n-1)
      svg+='<text x="'+Math.min(x(j),1009)+'" y="215" text-anchor="middle">'+time(a[j].t)+'</text>';
  }
  $('trend').innerHTML=svg;
  text('currentKey',name);$('baseKey').hidden=!ref.length;text('baseKey',refName);
  $('goalKey').hidden=aim===null;text('goalKey','Meta de '+f(aim,1)+(key==='rate'?' FPS':' ms'));
  text('window',n?n+' muestras · '+time(a[0].t)+' – '+time(a[n-1].t):'Sin resúmenes completos');
  text('focus',n?time(a[i].t)+'   ·   '+f(y1[i],fmt)+(ref.length?'     /     '+f(y2[i],fmt):'')+(key==='rate'&&!num(a[i].rate)?'   (tasa anunciada)':''):'Esperando el primer resumen');
  $('details').innerHTML=fields.map(([k,label,d,good])=>{
    let v=a[i]?.[k],w=b[i]?.[k],change=num(v)&&num(w)?v-w:null;
    let cls=good&&change?(change*good>0?'ok':'warn'):'';
    const relative=good&&num(change)&&w>0?' ('+(change>0?'+':'')+f(100*change/w,1)+' %)':'';
    return '<tr><td>'+label+'</td><td>'+f(v,d)+'</td><td>'+f(w,d)+'</td><td class="'+cls+'">'+(num(change)&&change>0?'+':'')+f(change,d)+relative+'</td></tr>';
  }).join('');
}
function ingest(p,chunk,from,end,enc,reset){
  if(reset || end<p.offset || p.enc!==enc || p.offset<from){
    const lost=!reset && p.offset!==0 && p.offset<from;
    p.reader=new VictoryParser();p.decoder=new TextDecoder(enc);p.offset=from;p.enc=enc;p.dropFirst=from>0;
    if(lost)message('Faltan muestras. La lectura se reinició en el último bloque disponible.');
  }
  if(end>p.offset){
    let part=p.decoder.decode(chunk.subarray(p.offset-from),{stream:true});
    if(p.dropFirst){
      const split=part.indexOf('\n');
      if(split<0)part='';else{part=part.slice(split+1);p.dropFirst=false}
    }
    p.reader.push(part);p.offset=end;
  }
}
function reader(){return {offset:0,reader:new VictoryParser()}}
function detect(bytes){
  return bytes[0]===255&&bytes[1]===254?'utf-16le':bytes[0]===254&&bytes[1]===255?'utf-16be':'utf-8';
}
async function readFile(file,p,active){
  if(!p.enc||file.size<p.offset){
    let enc=detect(new Uint8Array(await file.slice(0,3).arrayBuffer()));
    ingest(p,new Uint8Array(),0,0,enc,true);
  }
  const start=Math.max(p.offset,file.size-32*1024*1024);
  let pos=p.enc==='utf-8'?start:start-(start%2);
  while(pos<file.size){
    if(!active())return;
    const next=Math.min(file.size,pos+524288);
    const bytes=new Uint8Array(await file.slice(pos,next).arrayBuffer());
    ingest(p,bytes,pos,next,p.enc,false);pos=next;
    await new Promise(done=>setTimeout(done,0));
  }
}
async function loadFile(evt,reference){
  const file=evt.target.files[0];evt.target.value='';if(!file)return;
  const p=reader(),g=generation;
  try{
    message('Leyendo '+file.name+'…');
    await readFile(file,p,()=>g===generation);
    if(g!==generation)return;
    p.reader.push(p.decoder?.decode()+'\n');
    if(!p.reader.rows.length&&!p.reader.pulse)throw new Error('No hay muestras de VIctory en el archivo.');
    if(reference){
      if(!p.reader.rows.length)throw new Error('Se necesita al menos un resumen completo para comparar.');
      ref=p.reader.rows;refName=file.name;render();
    }else reset(file.name,'file',p.reader);
    message(file.size>33554432?'Se leyeron los últimos 32 MiB del archivo.':'');
  }catch(e){message(e.message)}
}
async function openLive(){
  if(!window.showOpenFilePicker){message('Este navegador no ofrece seguimiento directo. Use el script local o abra una copia.');return}
  try{
    const [handle]=await window.showOpenFilePicker();
    reset(handle.name,'live');liveHandle=handle;
    const g=generation,p=reader();
    async function tick(){
      if(g!==generation)return;
      try{
        const file=await handle.getFile();
        await readFile(file,p,()=>generation===g);
        if(g!==generation)return;
        source=p.reader;seen=Date.now();message('');render();
      }catch(e){if(g===generation)message('No se pudo acceder a la muestra. Reintentando…')}
      if(g===generation)setTimeout(tick,2000);
    }
    tick();
  }catch(e){if(e.name!=='AbortError')message(e.message)}
}
function poll(){
  if(!isReader||mode!=='feed')return;
  const s=document.createElement('script');
  s.src='feed.js?t='+Date.now();
  s.onload=s.onerror=()=>{s.remove();if(mode==='feed')setTimeout(poll,2000)};
  document.head.append(s);
}
window.victoryFeed=packet=>{
  if(mode!=='feed'||!packet||!Number.isSafeInteger(packet.end)||packet.end<packet.from)return;
  if(feed.seq===packet.seq)return;
  const raw=atob(packet.b64);
  if(raw.length!==packet.end-packet.from)return;
  let bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  ingest(feed,bytes,packet.from,packet.end,packet.encoding||'utf-8',packet.reset);
  feed.seq=packet.seq;source=feed.reader;
  if(packet.reset)nvHistory=[];
  seen=packet.t;gpu=packet.nv?{...packet.nv,t:seen}:null;
  if(gpu){nvHistory.push(gpu);if(nvHistory.length>480)nvHistory.shift()}
  render();
};
function startFeed(){feed=reader();reset('Registro del motor','feed',feed.reader);poll()}
$('target').onchange=e=>{target=Math.max(1,Math.min(240,Math.round(+e.target.value||20)));e.target.value=target;render()};
$('open').onchange=e=>loadFile(e,false);
$('compare').onchange=e=>loadFile(e,true);
$('live').onclick=openLive;$('resume').onclick=startFeed;
$('clear').onclick=()=>{ref=[];refName='';render()};
$('pin').onclick=()=>{if(!source.rows.length)return;ref=source.rows.map(r=>({...r}));refName='Fijada a las '+time(ref.at(-1).t);render()};
$('metric').replaceChildren(...fields.map(([k,v])=>new Option(v,k)));
$('metric').onchange=render;$('latest').onclick=()=>{cursor=null;render()};
function choose(i){cursor=source.rows.slice(-60)[i]?.t??null;render()}
$('cursor').oninput=e=>choose(+e.target.value);
$('heat').onclick=e=>{if(e.target.dataset.index!==undefined)choose(+e.target.dataset.index)};
$('trend').onclick=e=>{
  let box=$('trend').getBoundingClientRect();
  const w=Math.min(box.width,box.height*1050/222);
  const fraction=((e.clientX-box.left-(box.width-w)/2)*1050/w-58)/975;
  choose(Math.round(Math.max(0,Math.min(1,fraction))*Math.max(0,Math.min(source.rows.length,60)-1)));
};
$('export').onclick=()=>{
  if(!source.rows.length){message('No hay muestras para exportar.');return}
  let lines=[['utc',...fields.map(([k])=>k)].join(';')];
  for(let r of source.rows)lines.push([num(r.t)?new Date(r.t).toISOString():'',...fields.map(([k])=>num(r[k])?String(r[k]).replace('.',','):'')].join(';'));
  const url=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='victory-4gb.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
// Draw a shareable snapshot from one selected *report*. Never copy paths,
// filenames, raw log text, or a newer pulse into the export.
function snapshot(){
  const a=source.rows.slice(-60),n=a.length;
  if(!n){message('Espere al primer resumen completo para guardar una captura.');return}
  const i=cursor===null?n-1:a.findIndex(r=>r.t===cursor);
  if(i<0)return;
  const r=a[i],b=ref.slice(-n);
  while(b.length<n)b.unshift(null);
  const d=distribution(a),h=deviceAt(r.t,true),ms=frameMs(r);
  const canvas=document.createElement('canvas');
  canvas.width=1600;canvas.height=960;
  const ctx=canvas.getContext('2d'),mint='#65e2bd',sky='#88b8ff',gold='#ffc17b',white='#f2f7ff',dim='#aabccd';
  function box(x,y,w,height,c='#15212d'){
    ctx.fillStyle=c;ctx.fillRect(x,y,w,height);
  }
  function label(value,x,y,size=20,c=white,weight=500,width=1500){
    ctx.fillStyle=c;ctx.font=weight+' '+size+'px system-ui';ctx.fillText(value,x,y,width);
  }
  box(0,0,1600,960,'#0c121a');box(0,0,1600,6,mint);
  label('VIctory 4 GB',44,65,36,white,750);
  label('Dathi Build v9',314,65,25,mint,700);
  label(mode==='example'?($('preset').value==='pair'?'EJEMPLO · v8':'EJEMPLO · v9 A/B'):'REGISTRO · MOTOR',580,63,18,dim,700);
  label(new Date(r.t).toISOString()+'  /  '+time(r.t)+' local',1004,61,21,white,600,535);
  label($('scene').value.trim()||'Escena sin anotar',44,111,24,white,600,775);
  label('Muestra '+(i+1)+' de '+n+'    /    Meta '+f(target,0)+' FPS    /    '+f(1000/target)+' ms por cuadro',865,111,21,dim,500,675);
  const fps=r.rate??r.fps,extra=num(ms)?ms-1000/target:null;
  const cards=[
    [num(r.rate)?'FPS DEL INTERVALO':'FPS ANUNCIADOS',f(fps,2),f(pct(fps,target))+' % de la meta',mint],
    ['TIEMPO POR CUADRO',f(ms)+' ms',num(extra)?f(Math.abs(extra))+' ms '+(extra>0?'sobre la meta':'de margen'):'Sin medición',gold],
    ['VRAM DEL MOTOR',f(r.own,0)+' MiB',f(pct(r.own,r.budget))+' % de '+f(r.budget,0)+' MiB',sky],
    ['CAMBIO FRENTE A REF.',num(r.rate)&&b[i]?.rate>0?f(100*(r.rate/b[i].rate-1),2)+' %':'—',b[i]?'Referencia de '+f(b[i].rate,2)+' FPS':'Sin referencia','#baabff']
  ];
  cards.forEach(([k,v,note,color],j)=>{
    const x=44+j*381;box(x,142,367,147);box(x,142,367,4,color);
    label(k,x+20,180,17,dim,700);label(v,x+20,233,41,color,700);label(note,x+20,270,20);
  });
  box(44,309,932,338);box(994,309,558,338);
  label('FPS por intervalo',68,353,24,white,700);
  label('Actual',556,353,20,mint);if(ref.length)label('Referencia',654,353,20,sky);
  label('Meta',841,353,20,gold);
  const left=119,w=824,high=Math.max(target,...[...a,...b].map(v=>v?.rate??v?.fps).filter(num))*1.1;
  const x=j=>n===1?left+w/2:left+w*j/(n-1),y=v=>583-188*v/high;
  for(let j=0;j<=4;j++){
    const v=high*j/4;label(f(v),64,y(v)+6,17,dim,500,50);box(left,y(v),w,1,'#344355');
  }
  for(let j=0;j<w;j+=16)box(left+j,y(target),9,2,gold);
  for(const [series,color] of [[b,sky],[a,mint]]){
    ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();
    let valid=false;
    series.forEach((p,j)=>{
      const v=p?.rate??p?.fps;
      if(num(v)){
        if(valid)ctx.lineTo(x(j),y(v));else ctx.moveTo(x(j),y(v));
        if(j===i)box(x(j)-5,y(v)-5,10,10,color);
      }
      valid=num(v);
    });
    ctx.stroke();
  }
  box(x(i),383,1,202,white);
  label(time(a[0].t),left,622,18,dim);label('Selección · '+time(r.t),430,622,18,mint);label(time(a.at(-1).t),859,622,18,dim);
  label('Tareas del motor  /  ms',1019,353,24,white,700);
  const limit=Math.max(1000/target,...tasks.map(([k])=>r[k]).filter(num));
  tasks.forEach(([k,title,c],j)=>{
    const py=394+37*j;
    label(title,1019,py,19);box(1200,py-12,255,9,'#334455');
    if(num(r[k]))box(1200,py-12,255*r[k]/limit,9,c);
    box(1200+255*1000/target/limit,py-17,1,19,white);label(f(r[k]),1470,py,19,white,650,74);
  });
  label('Las tareas se solapan. Evite sumar sus tiempos.',1019,624,17,dim);
  box(44,665,1508,142);
  label('Estabilidad',68,702,23,white,700);
  label('Media '+f(d.mean,2)+' FPS     /     P90 de intervalos '+f(d.p90)+' ms     /     Máximo '+f(d.peak)+' ms     /     En meta '+d.met+' de '+d.total,285,702,19,white,500,1216);
  d.ms.forEach((m,j)=>box(68+1460*j/n,721,1460/n-3,23,heatColor(m)));
  box(68+1460*i/n,749,1460/n-3,3,white);
  label('Cola GPU '+f(r.busy)+' %     /     Dibujos '+f(r.draw,0)+'     /     Sin pipeline '+f(r.dropped,0)+'     /     Indirectos omitidos '+f(r.indirect,0)+'     /     Fallos de shader observados '+f(r.shaderFails,0),68,785,19,dim,500,1450);
  label(h?'NVIDIA   '+time(h.t)+'    /    GPU '+f(h.util,0)+' %    /    '+f(h.gpuUsed,0)+' de '+f(h.gpuTotal,0)+' MiB    /    '+f(h.clock,0)+' MHz    /    '+f(h.temp,0)+' °C    /    '+f(h.power)+' W':'NVIDIA   /   Sin lectura a ±2,5 s del resumen seleccionado',44,858,22,sky,600);
  label($('contrast').textContent,44,899,20,white,500,1460);
  label('Intervalos de '+time(a[0].t)+' a '+time(a.at(-1).t)+'  ·  '+f(d.sec)+' s con contador  ·  Los guiones indican datos ausentes.',44,936,18,dim,500,1220);
  label('DATHI    /    09',1365,920,21,mint,760);
  return canvas;
}
$('shot').onclick=()=>{
  const canvas=snapshot();if(!canvas)return;
  canvas.toBlob(blob=>{
    if(!blob){message('No se pudo crear la imagen.');return}
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download='VIctory-Dathi-'+Date.now()+'.png';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  },'image/png');
};
$('preset').onchange=()=>{
  const kind=$('preset').value,pair=kind==='pair',route=kind==='route',boat=kind==='boat';
  if(!kind)return;
  const rows=pair?demo[0]:route?demo[2].slice(0,30):boat?demo[2].slice(30):demo[2];
  reset(pair?'Ejemplo v8 · sin indicadores de cola':'Ejemplo v9 · A/B', 'example',{rows,pulse:null});
  ref=pair?demo[1]:route?demo[0].slice(0,30):[];
  refName=pair?'v8 · con indicadores':route?'v8 · sin indicadores':'';
  $('scene').value=(route?'Recorrido':boat?'Bote quieto':'Recorrido y bote')+' · 720p medio';
  render();
};
if(isReader)startFeed();else{
  $('preset').value='pair';$('preset').onchange();
}
setInterval(status,1000);
