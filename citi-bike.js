// //fetch our station data from citi bike
// async function getBikeData(){
//     const [statusRes, infoRes] = await Promise.all ([
//         fetch('https://gbfs.citibikenyc.com/gbfs/en/station_status.json'),
//         fetch('https://gbfs.citibikenyc.com/gbfs/en/station_information.json')
//     ]);

//     const statusData = await statusRes.json();
//     const infoData = await infoRes.json();

//     //when you use this function later, this is the only part that it will spit out later
//     return {
//         statuses: statusData.data.stations,
//         infos: infoData.data.stations,
//         // ttl: statusData.ttl
//     }
// }

// function joinStationData(statuses, infos){
//     return statuses.map(status => {
//         const info = infos.find(i => i.station.id === status.station_id);
//         return {
//             id: status.station_id,
//             name: info ? info.name : 'Unkown Station',
//             bikesAvailable: status.num_bikes_available,
//             docksAvailable: status.num_docks_available,
//             isRenting: status.is_renting === 1
//         };
//     });
// }


// async function renderChart(){
//     //pulling in bike data into the function to chart the data
//     const {statuses, infos} = await getBikeData();
//     const joined = joinStationData(statuses, infos);

//     const topStations = joined
//         .filter(station => station.isRenting) //only includes station currently renting bikes
//         .sort((a, b) => b.bikesAvailable - a.bikesAvailable) //most to least bikes avaiblable
//         .slice(0, 10) //only look at top 10 stations

//         const names = topStations.map(s => s.name);
//         const bikes = topStations.map(s => s.bikesAvailable);
//         const docks = topStations.map(s => s.docksAvailable);

//         new Chart (document.getElementById('bikeChart'), {
//             type: 'bar',
//             data: {
//                 labels: names,
//                 datasets: [
//                     {label: 'Bikes Available', data: bikes},
//                     {label: 'Docks Available', data: docks}
//                 ]
//             },

//             options: {
//                 responsive: true,
//                 plugins: {
//                     title: {display: true, text: 'Top 10 Citi Bikes Right Now'},
//                     legend: {display: true}
//                 },
//                 scales: {
//                     y: {beginAtZero: true}
//                 }
//             }
//         });

// }

// renderChart();


async function getBikeData() {
  const [statusRes, infoRes] = await Promise.all([
    fetch('https://gbfs.citibikenyc.com/gbfs/en/station_status.json'),
    fetch('https://gbfs.citibikenyc.com/gbfs/en/station_information.json')
  ]);

  const statusData = await statusRes.json();
  const infoData = await infoRes.json();

  return {
    statuses: statusData.data.stations,
    infos: infoData.data.stations,
    ttl: statusData.ttl // seconds until this data may be stale — used later
  };
}

function joinStationData(statuses, infos) {
  return statuses.map(status => {
    const info = infos.find(i => i.station_id === status.station_id);
    return {
      id: status.station_id,
      name: info ? info.name : 'Unknown Station',
      bikesAvailable: status.num_bikes_available,
      docksAvailable: status.num_docks_available,
      isRenting: status.is_renting === 1
    };
  });
}

let bikeChart;


async function renderChart() {
  const { statuses, infos } = await getBikeData();
  const joined = joinStationData(statuses, infos);

  const topStations = joined
    .filter(station => station.isRenting)
    .sort((a, b) => b.bikesAvailable - a.bikesAvailable)
    .slice(0, 10);

  const names = topStations.map(s => s.name);
  const bikes = topStations.map(s => s.bikesAvailable);
  const docks = topStations.map(s => s.docksAvailable);


  if (bikeChart) {
        // chart already exists — update its data instead of making a new one
        bikeChart.data.labels = names;
        bikeChart.data.datasets[0].data = bikes;
        bikeChart.update();
    } else {
        // first time — create the chart
        bikeChart = new Chart(document.getElementById('bikeChart'), {
            type: 'bar',
            data: {
                labels: names,
                datasets: [
                    { label: 'Bikes Available', data: bikes },
                    { label: 'Docks Available', data: docks }
                ]
            },
            options: {
                responsive: true,
                scales: { y: { beginAtZero: true } }
            }
        });
        


    document.getElementById('lastUpdated').textContent =
        `Last updated: ${new Date().toLocaleTimeString()}`;
setTimeout(renderChart, ttl * 1000);


//   new Chart(document.getElementById('bikeChart'), {
//     type: 'bar',
//     data: {
//       labels: names,
//       datasets: [
//         { label: 'Bikes Available', data: bikes },
//         { label: 'Docks Available', data: docks }
//       ]
//     },
//     options: {
//       responsive: true,
//       plugins: {
//         title: { display: true, text: 'Top 10 Citi Bike Stations Right Now' },
//         legend: { display: true }
//       },
//       scales: {
//         y: { beginAtZero: true }
//       }
//     }
//   });
}
}






renderChart();

