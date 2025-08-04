import React, { useState, useEffect } from 'react';
import { Calculator, Car, Home, Utensils, Plane, Recycle, Leaf } from 'lucide-react';

const CarbonFootprintCalculator = () => {
  const [activeTab, setActiveTab] = useState('transport');
  const [data, setData] = useState({
    transport: {
      carKm: '',
      carType: 'essence',
      publicTransportKm: '',
      flightHours: ''
    },
    housing: {
      electricityKwh: '',
      heatingType: 'gaz',
      houseSize: '',
      people: ''
    },
    food: {
      meatMeals: '',
      localFood: 50,
      organicFood: 20
    },
    consumption: {
      clothingItems: '',
      electronics: '',
      recycling: 70
    }
  });

  const [results, setResults] = useState({
    transport: 0,
    housing: 0,
    food: 0,
    consumption: 0,
    total: 0
  });

  // Facteurs d'émission (kg CO2 par unité)
  const emissionFactors = {
    transport: {
      essence: 0.21, // kg CO2/km
      diesel: 0.19,
      hybride: 0.12,
      electrique: 0.05,
      publicTransport: 0.08,
      flight: 90 // kg CO2/heure de vol
    },
    housing: {
      electricity: 0.057, // kg CO2/kWh (moyenne France)
      gaz: 0.234, // kg CO2/kWh
      fioul: 0.324,
      electrique: 0.057,
      pompeAChaleur: 0.02
    },
    food: {
      meatMeal: 5.5, // kg CO2 par repas avec viande
      baseDiet: 1200 // kg CO2/an pour alimentation de base
    },
    consumption: {
      clothing: 25, // kg CO2 par article
      electronics: 150 // kg CO2 par appareil
    }
  };

  const calculateFootprint = () => {
    const newResults = { transport: 0, housing: 0, food: 0, consumption: 0, total: 0 };

    // Transport
    const carKm = parseFloat(data.transport.carKm) || 0;
    const publicKm = parseFloat(data.transport.publicTransportKm) || 0;
    const flightHours = parseFloat(data.transport.flightHours) || 0;
    
    newResults.transport = 
      (carKm * emissionFactors.transport[data.transport.carType] * 52) + // par semaine * 52
      (publicKm * emissionFactors.transport.publicTransport * 52) +
      (flightHours * emissionFactors.transport.flight);

    // Logement
    const electricity = parseFloat(data.housing.electricityKwh) || 0;
    const people = parseFloat(data.housing.people) || 1;
    const houseSize = parseFloat(data.housing.houseSize) || 0;
    
    newResults.housing = 
      (electricity * emissionFactors.housing.electricity * 12) + // par mois * 12
      (houseSize * 15 * emissionFactors.housing[data.housing.heatingType]) / people; // chauffage estimé

    // Alimentation
    const meatMeals = parseFloat(data.food.meatMeals) || 0;
    const localFactor = (100 - data.food.localFood) / 100 * 0.3 + 0.7;
    const organicFactor = data.food.organicFood / 100 * 0.8 + 0.2;
    
    newResults.food = 
      (meatMeals * emissionFactors.food.meatMeal * 52) + // par semaine * 52
      (emissionFactors.food.baseDiet * localFactor * organicFactor);

    // Consommation
    const clothing = parseFloat(data.consumption.clothingItems) || 0;
    const electronics = parseFloat(data.consumption.electronics) || 0;
    const recyclingFactor = data.consumption.recycling / 100 * 0.7 + 0.3;
    
    newResults.consumption = 
      (clothing * emissionFactors.consumption.clothing + 
       electronics * emissionFactors.consumption.electronics) * recyclingFactor;

    newResults.total = newResults.transport + newResults.housing + newResults.food + newResults.consumption;
    
    setResults(newResults);
  };

  useEffect(() => {
    calculateFootprint();
  }, [data]);

  const updateData = (category, field, value) => {
    setData(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value
      }
    }));
  };

  const getImpactLevel = (total) => {
    if (total < 4000) return { level: 'Faible', color: 'text-green-600', bg: 'bg-green-100' };
    if (total < 8000) return { level: 'Modéré', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    if (total < 12000) return { level: 'Élevé', color: 'text-orange-600', bg: 'bg-orange-100' };
    return { level: 'Très élevé', color: 'text-red-600', bg: 'bg-red-100' };
  };

  const impact = getImpactLevel(results.total);

  const tabs = [
    { id: 'transport', name: 'Transport', icon: Car },
    { id: 'housing', name: 'Logement', icon: Home },
    { id: 'food', name: 'Alimentation', icon: Utensils },
    { id: 'consumption', name: 'Consommation', icon: Recycle }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-green-600 p-3 rounded-full mr-3">
              <Leaf className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">Calculateur d'Empreinte Carbone</h1>
          </div>
          <p className="text-gray-600">Évaluez votre impact environnemental et découvrez comment le réduire</p>
        </div>

        {/* Results Summary */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Votre Empreinte Carbone Annuelle</h2>
            <div className="flex items-center justify-center">
              <span className="text-4xl font-bold text-gray-800">{Math.round(results.total)}</span>
              <span className="text-xl text-gray-600 ml-2">kg CO₂</span>
            </div>
            <div className={`inline-block px-4 py-2 rounded-full mt-3 ${impact.bg}`}>
              <span className={`font-semibold ${impact.color}`}>Impact {impact.level}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <Car className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <div className="font-semibold text-gray-800">{Math.round(results.transport)} kg</div>
              <div className="text-sm text-gray-600">Transport</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <Home className="w-6 h-6 text-orange-600 mx-auto mb-2" />
              <div className="font-semibold text-gray-800">{Math.round(results.housing)} kg</div>
              <div className="text-sm text-gray-600">Logement</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Utensils className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <div className="font-semibold text-gray-800">{Math.round(results.food)} kg</div>
              <div className="text-sm text-gray-600">Alimentation</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <Recycle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
              <div className="font-semibold text-gray-800">{Math.round(results.consumption)} kg</div>
              <div className="text-sm text-gray-600">Consommation</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="flex border-b">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center py-4 px-4 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-5 h-5 mr-2" />
                <span className="font-medium">{tab.name}</span>
              </button>
            ))}
          </div>

          <div className="p-6">
            {/* Transport Tab */}
            {activeTab === 'transport' && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Vos déplacements</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Kilomètres en voiture par semaine
                    </label>
                    <input
                      type="number"
                      value={data.transport.carKm}
                      onChange={(e) => updateData('transport', 'carKm', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Ex: 200"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Type de véhicule
                    </label>
                    <select
                      value={data.transport.carType}
                      onChange={(e) => updateData('transport', 'carType', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="essence">Essence</option>
                      <option value="diesel">Diesel</option>
                      <option value="hybride">Hybride</option>
                      <option value="electrique">Électrique</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Transports en commun (km/semaine)
                    </label>
                    <input
                      type="number"
                      value={data.transport.publicTransportKm}
                      onChange={(e) => updateData('transport', 'publicTransportKm', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Ex: 50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Heures de vol par an
                    </label>
                    <input
                      type="number"
                      value={data.transport.flightHours}
                      onChange={(e) => updateData('transport', 'flightHours', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Ex: 10"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Housing Tab */}
            {activeTab === 'housing' && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Votre logement</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Consommation électrique (kWh/mois)
                    </label>
                    <input
                      type="number"
                      value={data.housing.electricityKwh}
                      onChange={(e) => updateData('housing', 'electricityKwh', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Ex: 300"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Type de chauffage
                    </label>
                    <select
                      value={data.housing.heatingType}
                      onChange={(e) => updateData('housing', 'heatingType', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="gaz">Gaz naturel</option>
                      <option value="electrique">Électrique</option>
                      <option value="fioul">Fioul</option>
                      <option value="pompeAChaleur">Pompe à chaleur</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Surface du logement (m²)
                    </label>
                    <input
                      type="number"
                      value={data.housing.houseSize}
                      onChange={(e) => updateData('housing', 'houseSize', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Ex: 80"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre de personnes dans le foyer
                    </label>
                    <input
                      type="number"
                      value={data.housing.people}
                      onChange={(e) => updateData('housing', 'people', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Ex: 2"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Food Tab */}
            {activeTab === 'food' && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Vos habitudes alimentaires</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Repas avec viande par semaine
                    </label>
                    <input
                      type="number"
                      value={data.food.meatMeals}
                      onChange={(e) => updateData('food', 'meatMeals', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Ex: 7"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Alimentation locale (%): {data.food.localFood}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={data.food.localFood}
                      onChange={(e) => updateData('food', 'localFood', parseInt(e.target.value))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Importée</span>
                      <span>Locale</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Alimentation bio (%): {data.food.organicFood}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={data.food.organicFood}
                      onChange={(e) => updateData('food', 'organicFood', parseInt(e.target.value))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Conventionnelle</span>
                      <span>Bio</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Consumption Tab */}
            {activeTab === 'consumption' && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Votre consommation</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nouveaux vêtements par an
                    </label>
                    <input
                      type="number"
                      value={data.consumption.clothingItems}
                      onChange={(e) => updateData('consumption', 'clothingItems', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Ex: 15"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nouveaux appareils électroniques par an
                    </label>
                    <input
                      type="number"
                      value={data.consumption.electronics}
                      onChange={(e) => updateData('consumption', 'electronics', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Ex: 2"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Taux de recyclage (%): {data.consumption.recycling}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={data.consumption.recycling}
                      onChange={(e) => updateData('consumption', 'recycling', parseInt(e.target.value))}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Jamais</span>
                      <span>Toujours</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <Calculator className="w-6 h-6 mr-2 text-green-600" />
            Recommandations pour réduire votre empreinte
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">🚗 Transport</h4>
              <p className="text-sm text-green-700">
                Privilégiez les transports en commun, le vélo ou la marche. 
                Optez pour un véhicule électrique ou hybride.
              </p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">🏠 Logement</h4>
              <p className="text-sm text-blue-700">
                Améliorez l'isolation, utilisez des appareils économes en énergie
                et réglez votre thermostat à 19°C.
              </p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg">
              <h4 className="font-semibold text-orange-800 mb-2">🥗 Alimentation</h4>
              <p className="text-sm text-orange-700">
                Réduisez votre consommation de viande, privilégiez les produits
                locaux et de saison.
              </p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold text-purple-800 mb-2">♻️ Consommation</h4>
              <p className="text-sm text-purple-700">
                Achetez moins mais mieux, réparez au lieu de jeter,
                et recyclez systématiquement.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-500 text-sm">
          <p>Objectif climatique : 2 tonnes de CO₂ par personne et par an d'ici 2030</p>
        </div>
      </div>
    </div>
  );
};

export default CarbonFootprintCalculator;