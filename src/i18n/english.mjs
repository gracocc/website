import members from '../content/members.json';
import events from '../content/events.json';
export const nameEn='Consolidated Research Group in Gravitation, Cosmology, Fields and Strings';
export const areasEn={'Cosmología':'Cosmology','Gravitación':'Gravitation','Matemáticas':'Mathematics'};
const categories={
 'Investigadores':'Researchers','Investigadores externos':'External researchers','Estudiantes de posgrado':'Graduate students','Estudiantes de pregrado':'Undergraduate students',
 'Integrantes':'Members',
 'Congresos':'Meetings','Conferencias':'Conferences','Seminarios':'Seminars','Coloquios':'Colloquia','Cursos':'Courses','Talleres':'Workshops',
};
const profiles={
 'carlos-edgardo-rodriguez-benites':['PhD in Science, specializing in Physics','Research faculty','Cosmology, gravitation, physics education and philosophy of physics'],
 'alan-jhonatan-chavez-obregon':['PhD in Science, specializing in Mathematics','Research faculty','Mathematical analysis and differential equations'],
 'katharine-ivette-cuba-quispe':['Master’s degree in Physics','Research faculty','Cosmology and gravitation'],
 'manuel-alberto-gonzalez-espinoza':['PhD in Physics','Associate professor','Cosmology, modified gravity and teleparallel gravity'],
 'juan-manuel-zarate-pretel':['PhD in Physics','Postdoctoral researcher','Gravitation and astrophysics'],
 'sergio-santa-maria-linarez':['Master’s degree in Physical Sciences',null,'Cosmology'],
 'gustavo-alonso-tapia-mantilla':['Master’s degree in Physical Sciences',null,'Gravitation and field theory'],
 'fredy-medina-gamboa':['Bachelor’s degree in Physical Sciences','Master’s student','Cosmology and gravitation'],
 'manuel-alva-morales':['Licentiate degree in Physics',null,'Cosmology, gravitation, modified gravity, dark energy, inflation and dark-sector interactions'],
 'axel-jamil-leon-arteaga':['Licentiate degree in Physics',null,'Gravitation'],
 'katherine-emilia-santos-cortijo':['Bachelor’s degree in Physics',null,'Cosmology, gravitation and particle supersymmetry'],
};
export const membersEn=members.map(member=>{
 const [degree,role,areas]=profiles[member.slug]||[];
 const officialRoles={'Investigador en formación':'Researcher in training'};
 return {...member,degree:member.degree==='Bachiller en Ciencias Físicas'?'Bachelor’s degree in Physical Sciences':member.degreeEn ?? degree,role:member.roleEn ?? role ?? officialRoles[member.role],areas:member.areasEn ?? areas,category:categories[member.category]};
});
const eventCopy={
 'i-congreso-trujillano':['First Trujillo Meeting on Gravitation and Cosmology','A meeting with talks, roundtables and workshops on spacetime, cosmology and field theory.'],
 'international-joint-meeting':['International Joint Meeting on Cosmology and Gravitation','The University of Tarapacá and Universidad Nacional de Trujillo organized this meeting to foster scientific exchange in cosmology and gravitation.'],
 '2nd-international-joint-meeting':['2nd International Joint Meeting on Cosmology and Gravitation','A meeting organized by Pontificia Universidad Católica del Perú, Universidad Nacional de Trujillo and Universidad de Tarapacá.'],
 'quantum-week-unt-2025':['Quantum Week UNT 2025','Quantum physics talks organized by UNT physics faculty and students as part of World Quantum Day.'],
 'quantum-week-unt-2026':['Quantum Week UNT 2026','Quantum physics talks organized by UNT physics faculty and students to mark World Quantum Day.'],
 'introduccion-informacion-cuantica':['Introduction to Quantum Information','A 48-hour online course with seven four-hour theory sessions and 20 hours of group project work. It was designed mainly for physics students and required introductory university-level linear algebra.'],
 'coloquios-fisica-unt':['UNT Physics Colloquia: Lectures in Theoretical and Applied Physics','A free 80-hour series for physics students from their fifth semester onward, graduates and researchers. Certification requires 80% attendance.'],
};
const blockTitles={'Organizadores':'Organizers','Sede':'Venue','Ponentes Plenarios':'Plenary speakers','Comité Organizador':'Organizing committee','Ponentes':'Speakers','Comité Científico / Organizador':'Scientific and organizing committee','Grupos de Apoyo':'Supporting groups','Cronograma de clases':'Class schedule','Equipo Docente':'Teaching team'};
const resources={'Programa y recursos en Indico':'Program and materials on Indico','Programa oficial':'Official program','Ponentes de la edición 2026':'2026 speakers','Certificados':'Certificates','Cronograma y descripción oficial':'Official schedule and description','Contenidos del curso':'Course contents','Certificados de asistentes':'Attendance certificates','Grabaciones en el canal de GRACOCC':'Recordings on the GRACOCC channel','Programa del ciclo en Indico':'Program on Indico','Transmisiones en YouTube':'Streams on YouTube'};
const terms=[
 ['Grupo de Investigación Consolidado en Cosmología, Gravitación, Campos y Cuerdas','Consolidated Research Group in Cosmology, Gravitation, Fields and Strings'],
 ['Escuela Profesional de Física','School of Physics'],['Club de Física Teórica','Theoretical Physics Club'],['Colegio de Físicos del Perú','Peruvian College of Physicists'],
 ['Facultad de Ciencias Físicas y Matemáticas','Faculty of Physical and Mathematical Sciences'],['Facultad de Ciencias,','Faculty of Science,'],
 ['Departamento de Física','Department of Physics'],['Universidad de Buenos Aires','University of Buenos Aires'],['Observatorio Nacional de Atenas','National Observatory of Athens'],['Universidad de Lisboa','University of Lisbon'],['Universidad de Portsmouth','University of Portsmouth'],['Universidad de Tartu','University of Tartu'],['Universidad Ben-Gurión del Néguev','Ben-Gurion University of the Negev'],
 ['Grupo de Investigación en Cosmología y Gravitación de la PUCP','PUCP Research Group in Cosmology and Gravitation'],['Programa de Maestría en Física de la PUCP','PUCP Master’s Program in Physics'],['Grupo de Cosmología y Gravitación de la Universidad de Tarapacá','Universidad de Tarapacá Cosmology and Gravitation Group'],['Programa de Maestría en Física de la Universidad de Tarapacá','Universidad de Tarapacá Master’s Program in Physics'],['Programa de Doctorado en Física en UTA-ULS-UV','UTA–ULS–UV Doctoral Program in Physics'],
 ['(Ayudante)','(Teaching assistant)'],['Investigador en fundamentos de mecánica cuántica y teoría de la información.','Researcher in the foundations of quantum mechanics and information theory.'],['Estudiante e investigador en dinámica y termodinámica cuántica.','Student and researcher in quantum dynamics and thermodynamics.'],
 ['13 y 20 de diciembre de 2025','December 13 and 20, 2025'],['10, 17 y 24 de enero de 2026','January 10, 17 and 24, 2026'],['7 y 21 de febrero de 2026','February 7 and 21, 2026'],
 ['Horario de las clases: 8:00 a. m. a 12:00 p. m. (hora de Perú). El afiche indica abril de 2026 como cierre general del curso.','Classes ran from 8 a.m. to noon in Peru. The poster lists April 2026 as the overall course closing month.'],
 ['Virtual, sincrónico','Live online'],['Perú','Peru'],['Brasil','Brazil'],['Canadá','Canada'],
];
const translateLine=str=>terms.reduce((value,[es,en])=>value.replaceAll(es,en),str);
export const eventsEn=events.map(event=>{
 const [title,summary]=eventCopy[event.slug]||[event.title,event.summary];
 return {...event,title,summary,category:categories[event.category],place:translateLine(event.place||''),blocks:event.blocks?.map(b=>({title:blockTitles[b.title]||b.title,items:b.items.map(translateLine)})),resources:event.resources?.map(r=>({...r,label:resources[r.label]||r.label}))};
});
export const researchEn=[
 {slug:'gravitacion',title:'Gravitation',intro:'Black holes, thermodynamics and the geometry of spacetime.',paragraphs:["Gravitation is a fundamental branch of physics that studies gravitational interactions between objects with mass. Within Einstein’s general relativity, our group investigates the properties and thermodynamics of black holes. We also study wormholes, hypothetical structures that could connect different regions of spacetime. We use numerical simulations to better understand these phenomena and their relationship to the geometry of spacetime."]},
 {slug:'cosmologia',title:'Cosmology',intro:'Cosmic expansion, dark matter and dark energy.',paragraphs:["Cosmology studies the universe as a whole: its origin, large-scale structure and evolution. Our research focuses on the accelerated expansion of the universe and the role of dark matter and dark energy in cosmic evolution. Through theoretical models, we explore how these components influence expansion and what they can reveal about the origin and future of the universe."]},
 {"slug":"matematicas","title":"Mathematics","intro":"Mathematical analysis, differential equations and applied mathematics.","paragraphs":["This area studies the properties of functions and solutions of differential and integro-differential equations. The group’s work includes the analysis of almost periodic functions and nonlocal equations involving infinitely many derivatives."]},
];
export const summariesEn={
 'interacting-ricci-type-holographic-dark-energy':'The study tests three models of interaction between dark matter and Ricci-type holographic dark energy using observations from cosmic chronometers and Type Ia supernovae.',
 'cosmological-dynamics-interacting-scalar-torsion':'The study examines the evolution of a scalar field coupled to gravitational torsion and its exchange of energy and momentum with cold dark matter.',
 'revisiting-interacting-vector-like-dark-energy':'The article studies how interactions between vector-like dark energy and dark matter affect cosmic expansion and compares the findings with observations.',
};
