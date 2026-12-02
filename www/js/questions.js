// Question bank. Format: [question, CORRECT answer, wrong1, wrong2, wrong3]
// Options are shuffled at runtime. Keys: e = easy, m = medium, h = hard.
(function (root, data) {
  if (typeof module === 'object' && module.exports) module.exports = data; else root.BA_Q = data;
})(typeof self !== 'undefined' ? self : this, {
sci: {
 e: [
  ["What planet is known as the Red Planet?","Mars","Venus","Jupiter","Mercury"],
  ["Which gas do plants absorb from the air for photosynthesis?","Carbon dioxide","Oxygen","Nitrogen","Hydrogen"],
  ["What is H2O commonly known as?","Water","Salt","Hydrogen peroxide","Ammonia"],
  ["How many bones are in an adult human body?","206","180","240","300"],
  ["Which organ pumps blood around the body?","Heart","Liver","Lungs","Kidney"]],
 m: [
  ["What is the chemical symbol for gold?","Au","Ag","Gd","Go"],
  ["Which part of a cell contains its DNA?","Nucleus","Ribosome","Cell wall","Vacuole"],
  ["Approximately how fast does light travel?","300,000 km/s","30,000 km/s","3,000,000 km/s","150,000 km/s"],
  ["Which blood cells help fight infection?","White blood cells","Red blood cells","Platelets","Plasma"],
  ["What force keeps the planets in orbit around the Sun?","Gravity","Magnetism","Friction","Nuclear force"]],
 h: [
  ["What is the most abundant gas in Earth's atmosphere?","Nitrogen","Oxygen","Argon","Carbon dioxide"],
  ["Which particle in an atom carries a negative charge?","Electron","Proton","Neutron","Positron"],
  ["What is the SI unit of electrical resistance?","Ohm","Volt","Ampere","Farad"],
  ["Which element has atomic number 6?","Carbon","Nitrogen","Boron","Oxygen"],
  ["Which process divides a cell into two identical daughter cells?","Mitosis","Meiosis","Osmosis","Diffusion"]]
},
math: {
 e: [
  ["What is 12 × 12?","144","124","132","148"],
  ["What is the square root of 81?","9","8","7","11"],
  ["How many degrees are in a right angle?","90","45","180","60"],
  ["What is 15% of 200?","30","15","20","25"],
  ["What is the next prime number after 7?","11","9","13","10"]],
 m: [
  ["Solve: 2x + 6 = 20. What is x?","7","6","8","10"],
  ["What is the sum of the interior angles of a triangle?","180°","360°","90°","270°"],
  ["What is 2 to the power of 10?","1024","512","2048","100"],
  ["What is the area of a circle with radius 3?","9π","6π","3π","12π"],
  ["What is 7! ÷ 5! ?","42","35","21","56"]],
 h: [
  ["What is the derivative of x³?","3x²","x²","3x","x³/3"],
  ["What is log₁₀(1000)?","3","2","10","100"],
  ["What is sin(90°)?","1","0","0.5","−1"],
  ["How many edges does a cube have?","12","8","6","24"],
  ["What is the sum of the integers from 1 to 100?","5050","5000","10100","4950"]]
},
tech: {
 e: [
  ["What does CPU stand for?","Central Processing Unit","Computer Personal Unit","Central Program Utility","Core Processing Unit"],
  ["Which company develops the Android operating system?","Google","Apple","Microsoft","Samsung"],
  ["What does 'www' stand for?","World Wide Web","World Wide Wire","Web Wide World","Wide Web Window"],
  ["Which device do you use to move a pointer on a computer screen?","Mouse","Keyboard","Monitor","Router"],
  ["What does USB stand for?","Universal Serial Bus","Universal System Board","United Serial Bus","Unified Signal Bus"]],
 m: [
  ["What does HTML stand for?","HyperText Markup Language","HighText Machine Language","HyperTool Multi Language","Home Text Markup Level"],
  ["Which language is mainly used to style web pages?","CSS","SQL","Python","Java"],
  ["How many bits are in one byte?","8","4","16","10"],
  ["Who is credited with inventing the World Wide Web?","Tim Berners-Lee","Bill Gates","Linus Torvalds","Steve Jobs"],
  ["What does AI stand for?","Artificial Intelligence","Automated Interface","Applied Intelligence","Advanced Input"]],
 h: [
  ["Which data structure follows First-In-First-Out ordering?","Queue","Stack","Tree","Heap"],
  ["What does the HTTP status code 404 mean?","Not Found","Forbidden","Server Error","Unauthorized"],
  ["Which protocol is used to browse websites securely?","HTTPS","FTP","SMTP","Telnet"],
  ["What is decimal 10 in binary?","1010","1100","1001","1110"],
  ["Who created the Linux kernel?","Linus Torvalds","Dennis Ritchie","Richard Stallman","Ken Thompson"]]
},
hist: {
 e: [
  ["Who was the first President of the United States?","George Washington","Abraham Lincoln","Thomas Jefferson","John Adams"],
  ["In which year did World War II end?","1945","1939","1918","1950"],
  ["Which ancient civilization built the pyramids of Giza?","Ancient Egyptians","Romans","Greeks","Persians"],
  ["Who was the first person to walk on the Moon?","Neil Armstrong","Buzz Aldrin","Yuri Gagarin","Michael Collins"],
  ["Which wall fell in 1989, symbolising the end of the Cold War division of Europe?","Berlin Wall","Great Wall","Hadrian's Wall","Western Wall"]],
 m: [
  ["Which empire was Julius Caesar a leader of?","Roman","Ottoman","Persian","Mongol"],
  ["In what year did the French Revolution begin?","1789","1776","1815","1848"],
  ["Who published the 95 Theses in 1517?","Martin Luther","John Calvin","Henry VIII","Erasmus"],
  ["Which ship sank in 1912 on its maiden voyage?","Titanic","Lusitania","Bismarck","Britannic"],
  ["Which explorer reached India by sea from Europe in 1498?","Vasco da Gama","Christopher Columbus","Ferdinand Magellan","James Cook"]],
 h: [
  ["The Peace of Westphalia (1648) ended which conflict?","Thirty Years' War","Hundred Years' War","Seven Years' War","Wars of the Roses"],
  ["Who was the first Emperor of a unified China?","Qin Shi Huang","Kublai Khan","Liu Bang","Sun Yat-sen"],
  ["The Congress of Vienna (1814–15) followed the defeat of whom?","Napoleon","Louis XIV","Bismarck","Charlemagne"],
  ["Which 1066 battle led to Norman rule of England?","Hastings","Agincourt","Waterloo","Bosworth"],
  ["In which year was the Magna Carta sealed?","1215","1066","1415","1348"]]
},
sport: {
 e: [
  ["How many players does a football (soccer) team have on the pitch?","11","9","10","12"],
  ["Which country hosted the 2016 Summer Olympics?","Brazil","China","United Kingdom","Japan"],
  ["In which sport do players 'slam dunk'?","Basketball","Volleyball","Tennis","Rugby"],
  ["How many rings are on the Olympic flag?","5","4","6","7"],
  ["Which colour card sends a footballer off the pitch?","Red","Yellow","Green","Blue"]],
 m: [
  ["Which country won the 2018 FIFA World Cup?","France","Croatia","Brazil","Germany"],
  ["How many points is a touchdown worth in American football (before the extra point)?","6","7","3","5"],
  ["Who has won the most Olympic gold medals of all time?","Michael Phelps","Usain Bolt","Carl Lewis","Mark Spitz"],
  ["In tennis, what is a score of zero called?","Love","Nil","Duck","Zero"],
  ["Which country won the 2022 FIFA World Cup?","Argentina","France","Brazil","Morocco"]],
 h: [
  ["Which country has won the most FIFA World Cups?","Brazil","Germany","Italy","Argentina"],
  ["How long is a marathon?","42.195 km","40 km","45 km","21.1 km"],
  ["Which was the first African nation to reach a World Cup semi-final?","Morocco","Ghana","Senegal","Cameroon"],
  ["Which cricketer is nicknamed the 'Master Blaster'?","Sachin Tendulkar","Brian Lara","Ricky Ponting","Virat Kohli"],
  ["Which nation won Olympic football gold at Atlanta 1996, a first for Africa?","Nigeria","Ghana","Cameroon","Egypt"]]
},
gk: {
 e: [
  ["What is the capital of France?","Paris","Lyon","Marseille","Nice"],
  ["How many continents are there?","7","6","5","8"],
  ["Which is the largest ocean?","Pacific","Atlantic","Indian","Arctic"],
  ["Which animal is known as the 'King of the Jungle'?","Lion","Tiger","Elephant","Leopard"],
  ["How many days are in a leap year?","366","365","364","367"]],
 m: [
  ["Which is the largest country in the world by area?","Russia","Canada","China","United States"],
  ["Which language has the most native speakers?","Mandarin Chinese","English","Spanish","Hindi"],
  ["What is the currency of Japan?","Yen","Won","Yuan","Ringgit"],
  ["Which mountain is the tallest above sea level?","Mount Everest","K2","Kilimanjaro","Denali"],
  ["Which country is home to the kangaroo?","Australia","New Zealand","South Africa","Brazil"]],
 h: [
  ["What is the smallest country in the world?","Vatican City","Monaco","San Marino","Liechtenstein"],
  ["Which is the longest river in South America?","Amazon","Orinoco","Paraná","Magdalena"],
  ["What is the capital of Canada?","Ottawa","Toronto","Vancouver","Montreal"],
  ["Which is the largest hot desert in the world?","Sahara","Gobi","Kalahari","Arabian"],
  ["In which city is the Nobel Peace Prize awarded?","Oslo","Stockholm","Geneva","Copenhagen"]]
},
afr: {
 e: [
  ["Which is the largest country in Africa by area?","Algeria","DR Congo","Sudan","Libya"],
  ["Which is the longest river in Africa?","Nile","Congo","Niger","Zambezi"],
  ["What is the capital of Kenya?","Nairobi","Mombasa","Kampala","Dodoma"],
  ["In which country is Mount Kilimanjaro?","Tanzania","Kenya","Uganda","Ethiopia"],
  ["Which desert covers much of North Africa?","Sahara","Kalahari","Namib","Gobi"]],
 m: [
  ["Who was the first President of independent Ghana?","Kwame Nkrumah","Nnamdi Azikiwe","Jomo Kenyatta","Julius Nyerere"],
  ["Which ancient kingdom of Nubia is known for its pyramids at Meroë?","Kush","Aksum","Mali","Benin"],
  ["Who wrote the novel 'Things Fall Apart'?","Chinua Achebe","Wole Soyinka","Ngũgĩ wa Thiong'o","Chimamanda Ngozi Adichie"],
  ["Which African country defeated Italy at the Battle of Adwa in 1896?","Ethiopia","Liberia","Egypt","Morocco"],
  ["Great Zimbabwe was built by the ancestors of which people?","Shona","Zulu","Yoruba","Maasai"]],
 h: [
  ["Which Malian emperor's 1324 pilgrimage to Mecca displayed immense wealth?","Mansa Musa","Sundiata Keita","Askia Muhammad","Sunni Ali"],
  ["Which city was a famous centre of learning in medieval West Africa?","Timbuktu","Lagos","Nairobi","Kinshasa"],
  ["Who became South Africa's first democratically elected President in 1994?","Nelson Mandela","Thabo Mbeki","Desmond Tutu","Oliver Tambo"],
  ["Which Nobel laureate wrote 'Death and the King's Horseman'?","Wole Soyinka","Naguib Mahfouz","Nadine Gordimer","J. M. Coetzee"],
  ["The ancient Kingdom of Aksum was located in present-day:","Ethiopia and Eritrea","Nigeria","Egypt","Senegal"]]
},
ent: {
 e: [
  ["Who is known as the 'King of Pop'?","Michael Jackson","Elvis Presley","Prince","Usher"],
  ["Which animated film features a lion cub named Simba?","The Lion King","Madagascar","Bambi","Zootopia"],
  ["Which country's film industry is called Nollywood?","Nigeria","Ghana","Kenya","South Africa"],
  ["Which instrument has black and white keys?","Piano","Guitar","Violin","Drums"],
  ["What is the name of Harry Potter's school?","Hogwarts","Beauxbatons","Durmstrang","Ilvermorny"]],
 m: [
  ["Which film franchise features Captain Jack Sparrow?","Pirates of the Caribbean","Treasure Island","Peter Pan","Sinbad"],
  ["Who directed the 1997 film 'Titanic'?","James Cameron","Steven Spielberg","Christopher Nolan","Ridley Scott"],
  ["Which band recorded 'Bohemian Rhapsody'?","Queen","The Beatles","Led Zeppelin","Pink Floyd"],
  ["Which music genre was pioneered by Fela Kuti?","Afrobeat","Highlife","Reggae","Soukous"],
  ["Which Marvel film is set in the fictional African nation of Wakanda?","Black Panther","Thor","Iron Man","Doctor Strange"]],
 h: [
  ["Which Nigerian author wrote 'Half of a Yellow Sun'?","Chimamanda Ngozi Adichie","Chinua Achebe","Ben Okri","Buchi Emecheta"],
  ["Which film won Best Picture at the Oscars held in 2020?","Parasite","1917","Joker","Ford v Ferrari"],
  ["Who composed 'The Four Seasons'?","Antonio Vivaldi","J. S. Bach","W. A. Mozart","Ludwig van Beethoven"],
  ["Which TV series features the Iron Throne?","Game of Thrones","Vikings","The Witcher","Shadow and Bone"],
  ["Which Senegalese singer is famous for the song '7 Seconds'?","Youssou N'Dour","Salif Keita","Fela Kuti","Angélique Kidjo"]]
}
});
