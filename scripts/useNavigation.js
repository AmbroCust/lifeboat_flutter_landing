const { ref, onMounted, onUnmounted, useTemplateRef } = Vue;

export function useNavigation() {
  const sections = ref([
    {id: 'hero',label: 'Все за борт!'},
    {id: 'about',label: 'О проекте'},
    {id: 'team',label: 'Ваша команда'},
    {id: 'bggeek',label: 'Board Game Geek'},
    {id: 'meteo',label: 'Сводка с моря'},
    {id: 'players',label: 'Статистика выживших'},
  ]);
  const activeSection = ref('hero');
//   const hero = ref(null);
//   const about = ref(null);
//   const team = ref(null);
//   const bggeek = ref(null);
//   const meteo = ref(null);
//   const players = ref(null);
  const sectionRefs =  { 
    hero: useTemplateRef('hero'),
    about: useTemplateRef('about'),
    team: useTemplateRef('team'),
    bggeek: useTemplateRef('bggeek'),
    meteo: useTemplateRef('meteo'),
    players: useTemplateRef('players'),
   };

  function scrollToSection(section_id) {
    activeSection.value = section_id;
    sectionRefs[section_id].value.scrollIntoView({ behavior: 'smooth' });
  }

  let observer = null;

  onMounted(() => {
    observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const foundId = Object.keys(sectionRefs).find(
                        (key) => sectionRefs[key].value === entry.target
                    );
                    if (foundId) {
                        activeSection.value = foundId;
                    }
                }
            })
        },
        {
            rootMargin: '-45% 0px -45% 0px'
        }
    );

    Object.values(sectionRefs).forEach((elRef) => {
        if (elRef.value) {
            observer.observe(elRef.value);
        }
    });
  });

  onUnmounted(() => {
    if (observer) {
      observer.disconnect();
    }
  });

  return { sections, activeSection, scrollToSection, sectionRefs};
}
