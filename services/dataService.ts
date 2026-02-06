import { Employee, Payslip, AttendanceStatus, LeaveRequest, DailySchedule, ShiftType, ExpenseClaim, SystemUser } from '../types';

const FIRST_NAMES = [
  "Aarav", "Aaron", "Abigail", "Adam", "Aditi", "Adrian", "Aiden", "Aisha", "Akira", "Alan",
  "Albert", "Alejandro", "Alex", "Alexander", "Alice", "Alicia", "Alisha", "Allen", "Allison", "Amara",
  "Amelia", "Amit", "Amy", "Ananya", "Andrea", "Andrew", "Angel", "Angela", "Anita", "Ann",
  "Anna", "Anthony", "Antonio", "Arjun", "Arthur", "Ashley", "Astrid", "Austin", "Ava", "Barbara",
  "Barry", "Beatrice", "Benjamin", "Bernice", "Betty", "Beverly", "Bianca", "Bill", "Billy", "Blake",
  "Bobby", "Bonnie", "Bradley", "Brandon", "Brenda", "Brian", "Brianna", "Brittany", "Bruce", "Bryan",
  "Caleb", "Cameron", "Carl", "Carlos", "Carol", "Carolyn", "Catherine", "Chad", "Charles", "Charlotte",
  "Chen", "Cheryl", "Chloe", "Christian", "Christina", "Christine", "Christopher", "Cindy", "Claire", "Clara",
  "Cody", "Connor", "Constance", "Courtney", "Craig", "Crystal", "Cynthia", "Daisy", "Dale", "Daniel",
  "Danielle", "Danny", "Darlene", "Darren", "Daryl", "David", "Dawn", "Dean", "Deborah", "Debra",
  "Deepak", "Denis", "Dennis", "Derek", "Derrick", "Diana", "Diane", "Diego", "Divya", "Dolores",
  "Donald", "Donna", "Doris", "Dorothy", "Douglas", "Dustin", "Dylan", "Earl", "Edith", "Edward",
  "Edwin", "Eileen", "Elaine", "Eleanor", "Elena", "Elizabeth", "Ella", "Ellen", "Emily", "Emma",
  "Eric", "Erica", "Erik", "Erin", "Ethan", "Eugene", "Eva", "Evelyn", "Ezra", "Fatima",
  "Felix", "Fiona", "Florence", "Frances", "Francis", "Frank", "Franklin", "Fred", "Frederick", "Gabriel",
  "Gail", "Gary", "Gavin", "Gene", "George", "Georgia", "Gerald", "Geraldine", "Gertrude", "Gina",
  "Gladys", "Glen", "Glenda", "Gloria", "Gordon", "Grace", "Greg", "Gregory", "Guy", "Hannah",
  "Harold", "Harry", "Harvey", "Hazel", "Heather", "Wei", "Helen", "Henry", "Herbert", "Hilda",
  "Hiroshi", "Holly", "Howard", "Hugh", "Ian", "Ida", "Imran", "Indira", "Irene", "Isaac",
  "Isabella", "Ivan", "Jack", "Jacob", "Jacqueline", "James", "Jamie", "Jane", "Janet", "Janice",
  "Jason", "Javier", "Jay", "Jean", "Jeanette", "Jeanne", "Jeff", "Jeffrey", "Jennifer", "Jeremy",
  "Jerome", "Jerry", "Jesse", "Jessica", "Jessie", "Jill", "Jim", "Jimmy", "Joan", "Joanne",
  "Jocelyn", "Joel", "John", "Johnny", "Jonathan", "Jordan", "Jorge", "Jose", "Joseph", "Josephine",
  "Joshua", "Joy", "Joyce", "Juan", "Judith", "Judy", "Julia", "Julian", "Julie", "June",
  "Justin", "Kai", "Karen", "Katherine", "Kathleen", "Kathryn", "Kathy", "Katie", "Kay", "Keith",
  "Kelly", "Ken", "Kenneth", "Kevin", "Kim", "Kimberly", "Krishna", "Kyle", "Lance", "Larry",
  "Laura", "Lauren", "Laurie", "Lawrence", "Leah", "Lee", "Leo", "Leonard", "Leslie", "Lester",
  "Lewis", "Liam", "Lillian", "Lily", "Linda", "Lisa", "Lloyd", "Logan", "Lois", "Lori",
  "Louis", "Louise", "Lucas", "Lucia", "Luis", "Luke", "Lydia", "Lynn", "Mabel", "Madeline",
  "Madison", "Mae", "Malcolm", "Manish", "Manuel", "Marc", "Marcia", "Marcus", "Margaret", "Maria",
  "Marian", "Marie", "Marilyn", "Mario", "Marion", "Mark", "Marlene", "Marsha", "Martha", "Martin",
  "Mary", "Mason", "Mathew", "Matthew", "Maureen", "Maurice", "Max", "Maxine", "Megan", "Mei",
  "Melanie", "Melinda", "Melissa", "Melvin", "Mercedes", "Meredith", "Michael", "Michelle", "Miguel", "Mike",
  "Mildred", "Milton", "Mina", "Molly", "Monica", "Nancy", "Natalie", "Nathan", "Nathaniel", "Neil",
  "Nelson", "Nicholas", "Nicole", "Nina", "Noah", "Nora", "Norma", "Norman", "Oliver", "Olivia",
  "Omar", "Oscar", "Owen", "Pamela", "Patricia", "Patrick", "Paul", "Paula", "Pauline", "Pedro",
  "Peggy", "Penny", "Perry", "Peter", "Philip", "Phillip", "Phyllis", "Priya", "Priscilla", "Rachel",
  "Rafael", "Rahul", "Ralph", "Ramona", "Randy", "Raul", "Ray", "Raymond", "Rebecca", "Regina",
  "Renee", "Ricardo", "Richard", "Rick", "Ricky", "Rita", "Robert", "Roberta", "Roberto", "Robin",
  "Robyn", "Rodney", "Roger", "Roland", "Ron", "Ronald", "Ronnie", "Rosa", "Rose", "Rosemary",
  "Ross", "Roy", "Ruby", "Russell", "Ruth", "Ryan", "Sabrina", "Sally", "Samantha", "Samuel",
  "Sandra", "Sanjay", "Sara", "Sarah", "Scott", "Sean", "Sebastian", "Sergio", "Seth", "Shane",
  "Shannon", "Sharon", "Shawn", "Sheila", "Shelly", "Sherri", "Sherry", "Shirley", "Sidney", "Silvia",
  "Sonia", "Sophia", "Sophie", "Stacey", "Stanley", "Stella", "Stephanie", "Stephen", "Steve", "Steven",
  "Sue", "Suman", "Susan", "Suzanne", "Sylvia", "Tamara", "Tammy", "Tanya", "Tara", "Ted",
  "Teresa", "Terrance", "Terrence", "Terry", "Theodore", "Theresa", "Thomas", "Tiffany", "Tim", "Timothy",
  "Tina", "Todd", "Tom", "Tommy", "Tony", "Tracey", "Tracy", "Travis", "Troy", "Tyler",
  "Valerie", "Vanessa", "Veronica", "Vicki", "Vickie", "Victor", "Victoria", "Vijay", "Vincent", "Viola",
  "Violet", "Virgil", "Virginia", "Vivian", "Wade", "Wallace", "Walter", "Wanda", "Warren", "Wayne",
  "Wendy", "Wesley", "Willard", "William", "Willie", "Wilma", "Winifred", "Xavier", "Yolanda", "Yuki",
  "Zachary", "Zara", "Zoe"
];

const LAST_NAMES = [
  "Abbott", "Acevedo", "Acosta", "Adams", "Adkins", "Aguilar", "Aguirre", "Ahmed", "Akers", "Albert",
  "Alexander", "Alford", "Allen", "Allison", "Alvarado", "Alvarez", "Anderson", "Andrews", "Anthony", "Archer",
  "Arellano", "Armstrong", "Arnold", "Arroyo", "Ashley", "Atkins", "Atkinson", "Austin", "Avery", "Avila",
  "Ayala", "Ayers", "Bailey", "Baird", "Baker", "Baldwin", "Ball", "Ballard", "Banks", "Barajas",
  "Barber", "Barker", "Barlow", "Barnes", "Barnett", "Barr", "Barrera", "Barrett", "Barron", "Barry",
  "Bartlett", "Barton", "Bass", "Bates", "Bauer", "Bautista", "Baxter", "Bean", "Beard", "Beasley",
  "Beck", "Becker", "Bell", "Bender", "Benjamin", "Bennett", "Benson", "Bentley", "Benton", "Berg",
  "Berger", "Bernard", "Berry", "Best", "Bird", "Bishop", "Black", "Blackburn", "Blackwell", "Blair",
  "Blake", "Blanchard", "Blankenship", "Blevins", "Bolton", "Bond", "Bonilla", "Booker", "Boone", "Booth",
  "Bowen", "Bowers", "Bowman", "Boyd", "Boyer", "Boyle", "Bradford", "Bradley", "Bradshaw", "Brady",
  "Branch", "Brandt", "Branham", "Braun", "Bray", "Brennan", "Brewer", "Bridges", "Briggs", "Bright",
  "Brinkley", "Britt", "Brock", "Brooks", "Brown", "Browning", "Bruce", "Bryan", "Bryant", "Buchanan",
  "Buck", "Buckley", "Buckner", "Bullock", "Burch", "Burgess", "Burke", "Burks", "Burnett", "Burns",
  "Burris", "Burt", "Burton", "Bush", "Butler", "Byers", "Byrd", "Cabrera", "Cain", "Calderon",
  "Caldwell", "Calhoun", "Callahan", "Camacho", "Cameron", "Campbell", "Campos", "Cannon", "Cantrell", "Cantu",
  "Cardenas", "Carey", "Carlson", "Carlton", "Carney", "Carpenter", "Carr", "Carrillo", "Carroll", "Carson",
  "Carter", "Carver", "Case", "Casey", "Cash", "Castaneda", "Castillo", "Castro", "Cervantes", "Chambers",
  "Chan", "Chandler", "Chaney", "Chang", "Chapman", "Charles", "Chase", "Chavez", "Chen", "Cherry",
  "Christensen", "Christian", "Church", "Clark", "Clarke", "Clay", "Clayton", "Clements", "Clemons", "Cleveland",
  "Cline", "Cobb", "Cochran", "Coffey", "Cohen", "Cole", "Coleman", "Collier", "Collins", "Colon",
  "Combs", "Compton", "Conley", "Conner", "Conrad", "Contreras", "Conway", "Cook", "Cooke", "Cooley",
  "Cooper", "Copeland", "Corcoran", "Cordova", "Corley", "Cortez", "Costa", "Costello", "Cotton", "Cox",
  "Craft", "Craig", "Crane", "Crawford", "Crosby", "Cross", "Cruz", "Cummings", "Cunningham", "Curry",
  "Curtis", "Dale", "Dalton", "Daly", "Daniel", "Daniels", "Daugherty", "Davenport", "David", "Davidson",
  "Davis", "Dawson", "Day", "Dean", "Decker", "Dejesus", "Delacruz", "Delaney", "Deleon", "Delgado",
  "Dennis", "Diaz", "Dickerson", "Dickson", "Dillard", "Dillon", "Dixon", "Dodson", "Dominguez", "Donaldson",
  "Donnelly", "Donovan", "Dorsey", "Dotson", "Douglas", "Dover", "Dowdy", "Dowell", "Doyle", "Drake",
  "Dudley", "Duffy", "Duke", "Duncan", "Dunlap", "Dunn", "Duran", "Durham", "Dyer", "Eaton",
  "Edwards", "Elliott", "Ellis", "Ellison", "Emerson", "England", "English", "Erickson", "Espinoza", "Estes",
  "Estrada", "Evans", "Everett", "Ewing", "Farley", "Farmer", "Farrell", "Faulkner", "Ferguson", "Fernandez",
  "Ferrell", "Fields", "Figueroa", "Finch", "Finley", "Fischer", "Fisher", "Fitzgerald", "Fitzpatrick", "Fleming",
  "Fletcher", "Flores", "Flowers", "Floyd", "Flynn", "Foley", "Forbes", "Ford", "Foreman", "Foster",
  "Fowler", "Fox", "Francis", "Franco", "Frank", "Franklin", "Franks", "Frazier", "Frederick", "Freeman",
  "French", "Frost", "Fry", "Frye", "Fuentes", "Fuller", "Fulton", "Gaines", "Gallagher", "Gallegos",
  "Galloway", "Gamble", "Garcia", "Gardner", "Garner", "Garrett", "Garrison", "Garza", "Gates", "Gay",
  "Gentry", "George", "Gibbs", "Gibson", "Gilbert", "Giles", "Gill", "Gillespie", "Gilliam", "Gilmore",
  "Glass", "Glenn", "Glover", "Goff", "Golden", "Gomez", "Gonzales", "Gonzalez", "Good", "Goodman",
  "Goodwin", "Gordon", "Gould", "Graham", "Grant", "Graves", "Gray", "Green", "Greene", "Greer",
  "Gregory", "Griffin", "Griffith", "Grimes", "Gross", "Guerra", "Guerrero", "Guthrie", "Gutierrez", "Guy",
  "Guzman", "Hahn", "Hale", "Haley", "Hall", "Hamilton", "Hammond", "Hampton", "Hancock", "Haney",
  "Hansen", "Hanson", "Hardin", "Harding", "Hardy", "Harmon", "Harper", "Harrell", "Harris", "Harrison",
  "Hart", "Hartman", "Harvey", "Hatfield", "Hawkins", "Hayden", "Hayes", "Haynes", "Hays", "Head",
  "Heath", "Hebert", "Henderson", "Hendricks", "Hendrix", "Henry", "Hensley", "Henson", "Herman", "hernandez",
  "Herrera", "Herring", "Hess", "Hester", "Hewitt", "Hickman", "Hicks", "Higgins", "Hill", "Hines",
  "Hinton", "Hobbs", "Hodge", "Hodges", "Hoffman", "Hogan", "Holcomb", "Holden", "Holder", "Holland",
  "Holloway", "Holman", "Holmes", "Holt", "Hood", "Hooper", "Hoover", "Hopkins", "Hopper", "Horn",
  "Horne", "Horton", "House", "Houston", "Howard", "Howe", "Howell", "Hubbard", "Huber", "Hudson",
  "Huff", "Huffman", "Hughes", "Hull", "Humphrey", "Hunt", "Hunter", "Hurley", "Hurst", "Hutchinson",
  "Hyde", "Ingram", "Irwin", "Jackson", "Jacobs", "Jacobson", "James", "Jarvis", "Jefferson", "Jenkins",
  "Jennings", "Jensen", "Jimenez", "Johns", "Johnson", "Johnston", "Jones", "Jordan", "Joseph", "Joyce",
  "Joyner", "Juarez", "Justice", "Kane", "Kaufman", "Keith", "Keller", "Kelley", "Kelly", "Kemp",
  "Kennedy", "Kent", "Kerr", "Key", "Kidd", "Kim", "King", "Kinney", "Kirby", "Kirk",
  "Kirkland", "Klein", "Kline", "Knapp", "Knight", "Knowles", "Knox", "Koch", "Kramer", "Lamb",
  "Lambert", "Lancaster", "Landry", "Lane", "Lang", "Langley", "Lara", "Larsen", "Larson", "Lawrence",
  "Lawson", "Le", "Leach", "Leblanc", "Lee", "Leon", "Leonard", "Lester", "Levine", "Levy",
  "Lewis", "Lindsay", "Lindsey", "Little", "Livingston", "Lloyd", "Logan", "Long", "Lopez", "Lott",
  "Love", "Lowe", "Lowery", "Lucas", "Luna", "Lynch", "Lynn", "Macdonald", "Macias",
  "Mack", "Madden", "Maddox", "Maldonado", "Malone", "Mann", "Manning", "Marks", "Marquez", "Marsh",
  "Marshall", "Martin", "Martinez", "Mason", "Massey", "Mathews", "Mathis", "Matthews", "Maxwell", "May",
  "Mayer", "Maynard", "Mayo", "Mays", "Mcbride", "Mccall", "Mccarthy", "Mccarty", "Mccray", "Mccclain", "Mcclure",
  "Mcconnell", "Mccormick", "Mccoy", "Mccray", "Mccullough", "Mcdaniel", "Mcdonald", "Mcdowell", "Mcfadden", "Mcfarland",
  "Mcgee", "Mcgill", "Mcguire", "Mcintosh", "Mcintyre", "Mckay", "Mckee", "Mckenzie", "Mckinney", "Mcknight",
  "Mclaughlin", "Mclean", "Mcleod", "Mcmahon", "Mcmillan", "Mcneil", "Mcpherson", "Meadows", "Medina", "Mejia",
  "Melendez", "Melton", "Mendez", "Mendoza", "Mercado", "Mercer", "Merrill", "Merritt", "Meyer", "Meyers",
  "Michael", "Middleton", "Miles", "Miller", "Mills", "Miranda", "Mitchell", "Molina", "Monroe", "Montgomery",
  "Montoya", "Moody", "Moon", "Mooney", "Moore", "Morales", "Moran", "Moreno", "Morgan", "Morin",
  "Morris", "Morrison", "Morrow", "Morse", "Morton", "Moses", "Mosley", "Moss", "Mueller", "Mullen",
  "Mullins", "Munoz", "Murphy", "Murray", "Myers", "Nash", "Navarro", "Neal", "Nelson", "Newman",
  "Newton", "Nguyen", "Nichols", "Nicholson", "Nielsen", "Nieves", "Nixon", "Noble", "Noel", "Nolan",
  "Norman", "Norris", "Norton", "Nunez", "Obrien", "Ochoa", "Oconnor", "Odom", "Odonnell", "Oliver",
  "Olsen", "Olson", "Oneal", "Oneill", "Orozco", "Orr", "Ortega", "Ortiz", "Osborn", "Osborne",
  "Owen", "Owens", "Pace", "Pacheco", "Padilla", "Page", "Palmer", "Park", "Parker", "Parks",
  "Parrish", "Parsons", "Pate", "Patel", "Patrick", "Patterson", "Patton", "Paul", "Payne", "Pearson",
  "Peck", "Pena", "Pennington", "Perez", "Perkins", "Perry", "Peters", "Petersen", "Peterson", "Petty",
  "Phelps", "Phillips", "Pickett", "Pierce", "Pineda", "Pittman", "Pitts", "Pollard", "Poole", "Pope",
  "Porter", "Potter", "Potts", "Powell", "Powers", "Pratt", "Preston", "Price", "Prince", "Pruitt",
  "Puckett", "Pugh", "Quinn", "Ramirez", "Ramos", "Ramsey", "Randall", "Randolph", "Rasmussen", "Ratliff",
  "Ray", "Raymond", "Reed", "Reese", "Reeves", "Reid", "Reilly", "Reyes", "Reynolds", "Rhodes",
  "Rice", "Rich", "Richard", "Richards", "Richardson", "Richmond", "Riddle", "Riggs", "Riley", "Rios",
  "Rivas", "Rivera", "Rivers", "Roach", "Robbins", "Roberson", "Roberts", "Robertson", "Robinson", "Robles",
  "Rocha", "Rodgers", "Rodriguez", "Rodriquez", "Rogers", "Rojas", "Rollins", "Roman", "Romero", "Rosales",
  "Rosario", "Rose", "Ross", "Roth", "Rowe", "Rowland", "Roy", "Ruiz", "Rush", "Russell",
  "Russo", "Rutledge", "Ryan", "Salas", "Salazar", "Salinas", "Sampson", "Sanchez", "Sanders", "Sandoval",
  "Sanford", "Santana", "Santiago", "Santos", "Sargent", "Saunders", "Savage", "Sawyer", "Schmidt", "Schneider",
  "Schroeder", "Schultz", "Schwartz", "Scott", "Sears", "Sellers", "Serrano", "Sexton", "Shaffer", "Shannon",
  "Sharp", "Sharpe", "Shaw", "Shelton", "Shepard", "Shepherd", "Sheppard", "Sherman", "Shields", "Short",
  "Silva", "Simmons", "Simon", "Simpson", "Sims", "Singleton", "Skinner", "Slater", "Sloan", "Small",
  "Smith", "Snider", "Snow", "Snyder", "Solis", "Solomon", "Sosa", "Soto", "Sparks", "Spears",
  "Spence", "Spencer", "Stafford", "Stanley", "Stanton", "Stark", "Steele", "Stein", "Stephens", "Stephenson",
  "Stevens", "Stevenson", "Stewart", "Stokes", "Stone", "Stout", "Strickland", "Strong", "Stuart", "Suarez",
  "Sullivan", "Summers", "Sutton", "Swanson", "Sweeney", "Sweet", "Sykes", "Talley", "Tanner", "Tate",
  "Taylor", "Terrell", "Terry", "Thomas", "Thompson", "Thornton", "Tillman", "Todd", "Torres", "Townsend",
  "Tran", "Travis", "Trevino", "Trujillo", "Tucker", "Turner", "Tyler", "Tyson", "Underwood", "Valdez",
  "Valencia", "Valentine", "Valenzuela", "Vance", "Vang", "Vargas", "Vasquez", "Vaughan", "Vaughn", "Vazquez",
  "Vega", "Velasquez", "Velazquez", "Velez", "Villarreal", "Vincent", "Vinson", "Wade", "Wagner", "Walker",
  "Wall", "Wallace", "Waller", "Walls", "Walsh", "Walter", "Walters", "Walton", "Ward", "Ware",
  "Warner", "Warren", "Washington", "Waters", "Watkins", "Watson", "Watts", "Weaver", "Webb", "Weber",
  "Webster", "Weeks", "Weiss", "Welch", "Wells", "West", "Wheeler", "Whitaker", "White", "Whitehead",
  "Whitfield", "Whitley", "Whitney", "Wiggins", "Wilcox", "Wilder", "Wiley", "Wilkerson", "Wilkins", "Wilkinson",
  "William", "Williams", "Williamson", "Willis", "Wilson", "Winters", "Wise", "Witt", "Wolf", "Wolfe",
  "Wong", "Wood", "Woodard", "Woods", "Woodward", "Wooten", "Workman", "Wright", "Wyatt", "Wynn",
  "Yang", "Yates", "York", "Young", "Zamora", "Zimmerman"
];

export const ROLES = ["Software Engineer", "Product Manager", "HR Specialist", "Marketing Lead", "Sales Executive", "Data Analyst", "DevOps Engineer", "Designer", "Content Strategist", "Accountant"];
export const DEPARTMENTS = ["Engineering", "Product", "Human Resources", "Marketing", "Sales", "Data Science", "Infrastructure", "Design", "Content", "Finance"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const HOLIDAYS = ['01-01', '01-26', '05-01', '08-15', '10-02', '11-12', '12-25'];

// In-memory store for simulation
let globalEmployees: Employee[] = [];
let globalSystemUsers: SystemUser[] = [
    { id: 'ADM-001', name: 'System Administrator', username: 'admin', email: 'admin@iris.com', role: 'admin', status: 'Active', joinedDate: '2023-01-01', department: 'IT' },
    { id: 'HR-001', name: 'HR Manager', username: 'hr', email: 'hr@iris.com', role: 'hr', status: 'Active', joinedDate: '2023-02-15', department: 'Human Resources' }
];

let globalLeaveRequests: LeaveRequest[] = [
    { id: 'LR-001', employeeId: 'EMP-100001', employeeName: 'Sarah Jenkins', department: 'Engineering', type: 'Casual', startDate: '2023-10-10', endDate: '2023-10-12', reason: 'Personal errands', status: 'Approved', appliedOn: '2023-10-01' },
    { id: 'LR-002', employeeId: 'EMP-100002', employeeName: 'Michael Chen', department: 'Product', type: 'Sick', startDate: '2023-09-05', endDate: '2023-09-06', reason: 'Viral fever', status: 'Approved', appliedOn: '2023-09-04' },
    { id: 'LR-003', employeeId: 'EMP-100003', employeeName: 'Jessica Dubrow', department: 'Human Resources', type: 'Privilege', startDate: '2023-11-20', endDate: '2023-11-25', reason: 'Vacation', status: 'Pending', appliedOn: '2023-11-01' },
    { id: 'LR-004', employeeId: 'EMP-100004', employeeName: 'David Kim', department: 'Engineering', type: 'Casual', startDate: '2023-11-15', endDate: '2023-11-15', reason: 'Doctor Appointment', status: 'Pending', appliedOn: '2023-11-10' }
];

let globalExpenseClaims: ExpenseClaim[] = [
    { id: 'EXP-101', employeeId: 'EMP-100001', employeeName: 'Sarah Jenkins', department: 'Engineering', category: 'Internet', amount: 45, date: '2023-10-30', status: 'Approved', description: 'Monthly Broadband Bill' },
    { id: 'EXP-102', employeeId: 'EMP-100001', employeeName: 'Sarah Jenkins', department: 'Engineering', category: 'Travel', amount: 120, date: '2023-10-15', status: 'Pending', description: 'Client Visit Uber' },
    { id: 'EXP-103', employeeId: 'EMP-100002', employeeName: 'Michael Chen', department: 'Product', category: 'Equipment', amount: 1500, date: '2023-10-01', status: 'Pending', description: 'New Monitor' }
];

let globalSchedules: DailySchedule[] = [];

/**
 * Deterministically generates an employee based on an index (0 - 99999).
 * This avoids storing 100k objects in memory.
 */
export const generateEmployee = (index: number): Employee => {
    // OVERRIDE FOR DEMO PERSONA (Index 1) to ensure "Sarah Jenkins" exists
    // Priority: ALWAYS Check this first before cache
    if (index === 1) {
        const today = new Date();
        const dob = `1990-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        
        return {
            id: 'EMP-001',
            index: 1,
            name: 'Sarah Jenkins',
            role: 'Senior Engineer',
            department: 'Engineering',
            salary: 125000,
            status: 'Active',
            joinDate: '2022-03-15',
            dob: dob, // Dynamic DOB for Birthday Demo
            email: 'sarah.jenkins@iris.com'
        };
    }

    // Check if we have a cached override for other users
    if (globalEmployees[index]) return globalEmployees[index];

    // Simple hashing for variation
    const nameIndex1 = (index * 7) % FIRST_NAMES.length;
    const nameIndex2 = (index * 13) % LAST_NAMES.length;
    const roleIndex = index % ROLES.length;
    const deptIndex = index % DEPARTMENTS.length;
    const salaryBase = 50000;
    const salaryVariance = (index * 123) % 100000;
    
    // Deterministic random date for dob
    const dobYear = 1980 + (index % 20);
    const dobMonth = (index % 12) + 1;
    const dobDay = (index % 28) + 1;

    return {
        id: `EMP-${100000 + index}`,
        index: index,
        name: `${FIRST_NAMES[nameIndex1]} ${LAST_NAMES[nameIndex2]}`,
        role: ROLES[roleIndex],
        department: DEPARTMENTS[deptIndex],
        salary: salaryBase + salaryVariance,
        status: index % 20 === 0 ? 'On Leave' : index % 50 === 0 ? 'Terminated' : 'Active',
        joinDate: `202${index % 4}-0${(index % 9) + 1}-15`,
        dob: `${dobYear}-${String(dobMonth).padStart(2, '0')}-${String(dobDay).padStart(2, '0')}`,
        email: `user${index + 1}@iris.com`
    };
};

/**
 * Generates a page of employees.
 */
export const getEmployeesPage = (page: number, pageSize: number): Employee[] => {
    const employees: Employee[] = [];
    const start = (page - 1) * pageSize;
    const end = Math.min(start + pageSize, 100000);

    for (let i = start; i < end; i++) {
        employees.push(generateEmployee(i));
    }
    return employees;
};

// --- CRUD Operations for Employees ---

export const updateEmployee = (updatedEmp: Employee) => {
    // In a real app, this would perform an API call.
    // Here we cache it in memory to simulate persistence during session.
    globalEmployees[updatedEmp.index] = updatedEmp;
    return updatedEmp;
};

export const deleteEmployee = (index: number) => {
    // Soft delete simulation
    if (!globalEmployees[index]) {
        globalEmployees[index] = generateEmployee(index);
    }
    globalEmployees[index].status = 'Terminated';
    return globalEmployees[index];
}

// --- System User Management (Admins & HRs) ---

export const getSystemUsers = (role?: 'admin' | 'hr'): SystemUser[] => {
    if (role) {
        return globalSystemUsers.filter(u => u.role === role);
    }
    return globalSystemUsers;
};

export const addSystemUser = (user: Omit<SystemUser, 'id' | 'joinedDate' | 'status'>) => {
    const id = `${user.role === 'admin' ? 'ADM' : 'HR'}-${Date.now().toString().slice(-4)}`;
    const newUser: SystemUser = {
        ...user,
        id,
        status: 'Active',
        joinedDate: new Date().toISOString().split('T')[0]
    };
    globalSystemUsers.unshift(newUser);
    return newUser;
};

export const updateSystemUserStatus = (id: string, status: 'Active' | 'Inactive') => {
    const user = globalSystemUsers.find(u => u.id === id);
    if (user) {
        user.status = status;
    }
};

export const deleteSystemUser = (id: string) => {
    globalSystemUsers = globalSystemUsers.filter(u => u.id !== id);
};

// --- Leave Management ---

export const getLeaveRequests = (): LeaveRequest[] => {
    return globalLeaveRequests;
}

export const getLeaveRequestsForEmployee = (employeeId: string): LeaveRequest[] => {
    return globalLeaveRequests.filter(lr => lr.employeeId === employeeId);
}

export const createLeaveRequest = (request: LeaveRequest) => {
    globalLeaveRequests.unshift(request);
}

export const updateLeaveRequestStatus = (id: string, status: 'Approved' | 'Rejected') => {
    const req = globalLeaveRequests.find(r => r.id === id);
    if (req) {
        req.status = status;
    }
}

// --- Expense Management (HR/Admin Side) ---

export const getExpenseClaims = (): ExpenseClaim[] => {
    return globalExpenseClaims;
}

export const updateExpenseClaimStatus = (id: string, status: 'Approved' | 'Rejected') => {
    const claim = globalExpenseClaims.find(c => c.id === id);
    if (claim) {
        claim.status = status;
    }
}

// --- Workforce Calendar & Schedules ---

export const getWorkforceSchedule = (date: string): DailySchedule[] => {
    // Simulate fetching schedule for a day
    // We'll generate some consistent data if not present
    const seed = new Date(date).getTime();
    const mockSchedules: DailySchedule[] = [];
    
    // Generate for first 20 employees for demo
    for(let i=0; i<20; i++) {
        const emp = generateEmployee(i);
        const existing = globalSchedules.find(s => s.date === date && s.employeeId === emp.id);
        
        if (existing) {
            mockSchedules.push(existing);
        } else {
            // Default logic
            const day = new Date(date).getDay();
            let status: AttendanceStatus = 'Present';
            let shift: ShiftType = 'Morning (9-6)';

            if (day === 0 || day === 6) status = 'Weekend';
            else if (Math.random() > 0.9) status = 'Leave';
            else if (Math.random() > 0.8) status = 'WFH';

            if (status === 'Present' && Math.random() > 0.7) shift = 'Evening (2-11)';

            mockSchedules.push({
                date,
                employeeId: emp.id,
                status,
                shift
            });
        }
    }
    return mockSchedules;
}

export const assignSchedule = (schedule: DailySchedule) => {
    const existingIdx = globalSchedules.findIndex(s => s.date === schedule.date && s.employeeId === schedule.employeeId);
    if (existingIdx >= 0) {
        globalSchedules[existingIdx] = schedule;
    } else {
        globalSchedules.push(schedule);
    }
}


/**
 * Simulates a backend search query.
 */
export const searchEmployees = (query: string): Employee[] => {
    // Search first 5000 indices for matches to simulate a DB search
    const results: Employee[] = [];
    const lowerQuery = query.toLowerCase().trim();
    
    if (!lowerQuery) return [];

    // Check if query looks like an ID
    if (lowerQuery.startsWith('emp-')) {
        const idNum = parseInt(lowerQuery.split('-')[1]);
        if (!isNaN(idNum) && idNum >= 100000) {
            return [generateEmployee(idNum - 100000)];
        }
    }

    // Name search simulation (checking a subset)
    for (let i = 0; i < 3000; i++) {
        const emp = generateEmployee(i);
        if (emp.name.toLowerCase().includes(lowerQuery)) {
            results.push(emp);
        }
        if (results.length >= 25) break; // Limit results
    }
    return results;
};

/**
 * Generates 24 months of payslips for a given employee.
 * Updated to include BREAKDOWN object for the Modal.
 */
export const generatePayslips = (employee: Employee): Payslip[] => {
    const payslips: Payslip[] = [];
    const baseSalary = employee.salary / 12; // Monthly gross roughly
    
    // Generate for last 2 years (2022-2023)
    let idCounter = 1;
    for (let year of [2022, 2023]) {
        for (let i = 0; i < 12; i++) {
            const basic = Math.round(baseSalary * 0.5);
            const hra = Math.round(baseSalary * 0.25);
            const allowances = Math.round(baseSalary * 0.25);
            const gross = basic + hra + allowances;
            const pf = Math.round(basic * 0.12);
            const tax = Math.round(gross * 0.1); // Simplified tax
            const net = gross - pf - tax;

            payslips.push({
                id: `SLIP-${employee.index}-${year}-${i+1}`,
                month: MONTHS[i],
                year: year,
                basic,
                hra,
                allowances,
                gross,
                pf,
                tax,
                net,
                generatedDate: `${year}-${String(i + 1).padStart(2, '0')}-28`,
                // Explicitly constructed breakdown for the Explainable Payslip Feature
                breakdown: {
                    basic: { formula: "ctc * 0.50", explanation: "50% of Monthly CTC", value: basic },
                    hra: { formula: "basic * 0.40", explanation: "40% of Basic Salary (Metro City Cap)", value: hra },
                    pf: { formula: "basic * 0.12", explanation: "Statutory 12% contribution", value: pf },
                    tax: { formula: "(gross - deductions) * 0.10", explanation: "Flat rate estimation based on projected income", value: tax }
                }
            });
        }
    }
    // Reverse to show newest first
    return payslips.reverse();
};

/**
 * Generates deterministic attendance data for a specific year and employee.
 */
export const getAttendanceForYear = (employeeIndex: number, year: number): Record<string, AttendanceStatus> => {
    const record: Record<string, AttendanceStatus> = {};
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0]; // YYYY-MM-DD
        const monthDay = dateStr.slice(5); // MM-DD
        const dayOfWeek = d.getDay();

        if (dayOfWeek === 0 || dayOfWeek === 6) {
            record[dateStr] = 'Weekend';
            continue;
        }

        if (HOLIDAYS.includes(monthDay)) {
            record[dateStr] = 'Holiday';
            continue;
        }

        // Deterministic random using index and timestamp
        const seed = Math.sin(employeeIndex * 997 + d.getTime()) * 10000;
        const rand = seed - Math.floor(seed);

        if (rand > 0.95) record[dateStr] = 'LOP';
        else if (rand > 0.90) record[dateStr] = 'Leave';
        else if (rand > 0.85) record[dateStr] = 'Half Day';
        else record[dateStr] = 'Present';
    }
    return record;
};

/**
 * Validates login credentials.
 * Super Admin: super / super123
 * Admin: admin / admin123 (or dynamically created)
 * HR: hr / hr123 (or dynamically created)
 * User: user{ID} / password{ID}  (e.g. user1 / password1)
 * Demo User: sarah / password (force Sarah Jenkins profile)
 */
export const authenticateUser = (username: string, password: string): { success: boolean, role?: 'super_admin' | 'admin' | 'hr' | 'employee', employeeId?: number, name?: string } => {
    
    // 1. Super Admin Hardcoded
    if (username === 'super' && password === 'super123') {
        return { success: true, role: 'super_admin', name: 'Root Administrator' };
    }

    // 2. Check Dynamic System Users (Admin/HR)
    // For demo simplicity, password is just username + "123" if created dynamically,
    // but we allow hardcoded admin/hr too if they match the list logic.
    const systemUser = globalSystemUsers.find(u => u.username === username);
    if (systemUser) {
        // Simplified password check for demo: standard logic or hardcoded for default
        const isValid = (username === 'admin' && password === 'admin123') || 
                        (username === 'hr' && password === 'hr123') ||
                        (password === `${username}123`); // Default password rule for new users
        
        if (isValid && systemUser.status === 'Active') {
            return { success: true, role: systemUser.role, name: systemUser.name };
        }
    }

    // 3. Special Demo User
    if (username === 'sarah' && password === 'password') {
         const emp = generateEmployee(1);
         return { success: true, role: 'employee', employeeId: 1, name: emp.name };
    }

    // 4. Check generic employee pattern: user123
    const userMatch = username.match(/^user(\d+)$/);
    if (userMatch) {
        const id = parseInt(userMatch[1]);
        if (id > 0 && id <= 100000) {
             const expectedPassword = `password${id}`;
             if (password === expectedPassword) {
                 const emp = generateEmployee(id - 1);
                 return { success: true, role: 'employee', employeeId: id - 1, name: emp.name };
             }
        }
    }

    return { success: false };
};

/**
 * Utility to download a mock file
 */
export const downloadMockFile = (filename: string, content: string, mimeType: string = 'text/plain') => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

export const getUserManualHTML = () => {
    return `
    <html>
        <head>
            <title>IRIS Platform Guide</title>
            <style>
                body { font-family: sans-serif; line-height: 1.6; color: #333; }
                h1 { color: #2F5BFF; }
                h2 { color: #4C7DFF; border-bottom: 1px solid #ddd; padding-bottom: 5px; }
                code { background: #f4f4f4; padding: 2px 5px; rounded: 3px; }
            </style>
        </head>
        <body>
            <h1>IRIS Payroll & Compliance Platform - User Manual</h1>
            <p>Welcome to IRIS. This guide covers the core functionalities available to administrators and employees.</p>
            
            <h2>1. Dashboard</h2>
            <p>The dashboard provides a real-time executive overview of payroll metrics, active employees, and compliance scores.</p>
            
            <h2>2. Employee Management</h2>
            <p>Admins can view, search, and manage the global workforce directory. You can add new employees or update existing profiles.</p>
            
            <h2>3. Payroll Processing</h2>
            <p>The payroll engine allows you to simulate, audit, and finalize payroll runs. It features AI-driven anomaly detection to prevent errors.</p>
            
            <h2>4. Compliance Center</h2>
            <p>Stay up-to-date with regulatory changes using the AI Research tool. Monitor audit logs and risk radar.</p>
        </body>
    </html>
    `;
};