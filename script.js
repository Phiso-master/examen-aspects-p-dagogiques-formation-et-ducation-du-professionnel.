document.addEventListener('DOMContentLoaded', () => {
    // --- Définition des Critères pour les Diagrammes ---
    
    const animationCriteria = {
        ids: [
            'maitriseFormateur', 'adaptationFormateur', 'qualiteQuestions', 
            'informationClaires', 'participationEchanges'
        ],
        // LABELS MIS À JOUR AVEC DES SAUTS DE LIGNE SIMPLES
        // NOTE: Le Chart.js callback gérera la division.
        labels: [
            'Maîtrise du formateur :', 
            'Adaptation du formateur\nau groupe :', 
            'Qualité des réponses\naux questions :', 
            'Informations claires\net pertinentes :', 
            'Participation et échanges\nfavorisés par le formateur :'
        ],
        canvasId: 'radarChartAnimation'
    };

    const contenuCriteria = {
        ids: [
            'objectifsAtteints', 'contenuAttentes', 'informationsStructurees', 
            'niveauDifficulte', 'pertinenceExemples'
        ],
        // LABELS MIS À JOUR AVEC DES SAUTS DE LIGNE SIMPLES
        labels: [
            'Objectifs annoncés\nsont atteints :', 
            'Contenu correspond\naux attentes :', 
            'Informations claires\net structurées :', 
            'Niveau de difficulté :', 
            'Pertinence des exemples\net des exercices pratiques :'
        ],
        canvasId: 'radarChartContenu'
    };

    const allCriteria = [animationCriteria, contenuCriteria];
    const rangeInputs = document.querySelectorAll('input[type="range"]');
    let charts = {}; 

    // --- Fonctions Chart.js et Mise à Jour des Diagrammes ---
    
    const initChart = (criteria) => {
        const ctx = document.getElementById(criteria.canvasId).getContext('2d');
        const initialData = criteria.ids.map(id => {
             const element = document.getElementById(id);
             return element ? parseInt(element.value) : 3;
        });

        const chartConfig = {
            type: 'radar',
            data: {
                labels: criteria.labels,
                datasets: [{
                    label: 'Votre Note',
                    backgroundColor: (criteria.canvasId === 'radarChartAnimation' ? 'rgba(255, 140, 0, 0.5)' : 'rgba(0, 123, 255, 0.5)'),
                    borderColor: (criteria.canvasId === 'radarChartAnimation' ? 'rgba(255, 140, 0, 1)' : 'rgba(0, 123, 255, 1)'),
                    pointBackgroundColor: 'white',
                    pointBorderColor: 'rgba(52, 58, 64, 1)',
                    borderWidth: 2,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        angleLines: { display: true },
                        suggestedMin: 1, suggestedMax: 5, 
                        grid: { color: 'rgba(0, 0, 0, 0.1)' },
                        pointLabels: { 
                            font: { size: 12 },
                            padding: 10,
                            // CORRECTION MAJEURE: Ajout de la fonction de rappel (callback)
                            callback: function(label) {
                                if (label) {
                                    // Sépare la chaîne à chaque '\n' pour la rendre multi-ligne
                                    return label.split('\n');
                                }
                                return label;
                            }
                        },
                        ticks: { stepSize: 1, backdropColor: "rgba(255, 255, 255, 0.7)" }
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        };

        charts[criteria.canvasId] = new Chart(ctx, chartConfig);
    };

    const updateChart = (chartId) => {
        const currentCriteria = allCriteria.find(c => c.canvasId === chartId);
        if (!currentCriteria) return;
        const newDataSet = currentCriteria.ids.map(id => {
            const element = document.getElementById(id);
            return element ? parseInt(element.value) : 3;
        });

        charts[chartId].data.datasets[0].data = newDataSet;
        charts[chartId].update();
    };

    initChart(animationCriteria);
    initChart(contenuCriteria);

    rangeInputs.forEach(range => {
        const spanValue = document.createElement('span');
        spanValue.textContent = range.value;
        range.parentNode.appendChild(spanValue);

        range.addEventListener('input', (event) => {
            const newValue = event.target.value;
            spanValue.textContent = newValue; 

            const id = event.target.id;
            if (animationCriteria.ids.includes(id)) {
                updateChart(animationCriteria.canvasId);
            } else if (contenuCriteria.ids.includes(id)) {
                updateChart(contenuCriteria.canvasId);
            }
        });
    });

    // --- LOGIQUE DE VALIDATION ET SOUMISSION PERSONNALISÉE ---
    
    const form = document.getElementById('evaluationForm');
    const submitBtn = document.getElementById('submitBtn');
    const submissionMessage = document.getElementById('submissionMessage');
    
    const getRadioValue = (name) => {
        const radios = document.getElementsByName(name);
        for (const radio of radios) {
            if (radio.checked) {
                return radio.value;
            }
        }
        return null; 
    };

    const validateForm = () => {
        let isFormValid = true;
        
        // 1. Vérification des groupes de radio requis (via data-required-name)
        const requiredGroups = form.querySelectorAll('.choice-group[data-required-name], .rating-group[data-required-name]');
        
        requiredGroups.forEach(group => {
            const name = group.getAttribute('data-required-name');
            const isChecked = document.querySelector(`input[name="${name}"]:checked`) !== null;
            
            if (!isChecked) {
                group.classList.add('error');
                isFormValid = false;
            } else {
                group.classList.remove('error');
            }
        });
        
        // 2. Vérification de la validation native (inputs range)
        if (!form.checkValidity()) {
             isFormValid = false;
        }

        return isFormValid;
    };

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const isFormValid = validateForm();

        if (!isFormValid) {
            alert("Veuillez remplir tous les champs obligatoires (choix multiples et notes) avant de soumettre.");
            
            const firstError = document.querySelector('.error') || document.querySelector(':invalid');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        // --- SI LE FORMULAIRE EST VALIDE, PROCÉDER À LA SOUMISSION ---
        const getScores = (ids) => ids.map(id => ({ criterion: id, score: parseInt(document.getElementById(id).value) }));

        const evaluationData = {
            dateEvaluation: document.getElementById('evaluationDate').value,
            dureeFormation: getRadioValue('dureeFormation'),
            rythmeFormation: getRadioValue('rythmeFormation'),
            supportsAdaptes: getRadioValue('supportsAdaptes'),
            conditionsAdequates: getRadioValue('conditionsAdequates'),
            animationPedagogie: getScores(animationCriteria.ids),
            contenuOrganisation: getScores(contenuCriteria.ids),
            utilitePratique: getRadioValue('utilitePratique'),
            plusApprecie: document.getElementById('plusApprecie').value,
            moinsApprecie: document.getElementById('moinsApprecie').value,
            pistesAmelioration: document.getElementById('pistesAmelioration').value,
            noteGlobale: getRadioValue('noteGlobale'),
            autresRemarques: document.getElementById('autresRemarques').value,
        };

        console.log("Données à envoyer au serveur (simulé) :", evaluationData);
        
        // Simuler l'envoi au serveur
        setTimeout(() => {
            submitBtn.style.display = 'none';
            submissionMessage.style.display = 'block';
            form.style.pointerEvents = 'none'; 
        }, 500);
    });
    
    // LOGIQUE CLÉ : Gestion de la classe pour le changement de couleur (méthode robuste)
    form.querySelectorAll('input[type="radio"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const name = e.target.name;
            const group = document.querySelector(`[data-required-name="${name}"]`);
            if (group) {
                group.classList.remove('error');
            }

            // 1. Désélectionner tous les labels de ce groupe de radio
            const allRadiosInGroup = document.getElementsByName(name);
            
            allRadiosInGroup.forEach(r => {
                const label = r.parentElement; // Le label est le parent direct de l'input
                if (label) {
                    label.classList.remove('is-selected');
                }
            });

            // 2. Ajouter la classe au label du radio coché
            const checkedLabel = e.target.parentElement;
            if (checkedLabel) {
                checkedLabel.classList.add('is-selected');
            }
        });
    });

    // Au chargement, si des radios sont déjà cochés, appliquer la classe
    form.querySelectorAll('input[type="radio"]:checked').forEach(radio => {
        const checkedLabel = radio.parentElement;
        if (checkedLabel) {
            checkedLabel.classList.add('is-selected');
        }
    });
});