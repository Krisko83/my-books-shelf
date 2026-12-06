# My BookShelf App
Discover, organize and keep track of the books, you love. Find inspiration in books that others read.

SoftUni - [React Native Course](https://softuni.bg/trainings/5152/react-native-october-2026) Final Project

Link to Requirements and Technical Specification - [Page](https://view.officeapps.live.com/op/view.aspx?src=https%3A%2F%2Fsoftuni%2Ebg%3A443%2Fdownloads%2Fsvn%2Fjs%2Dweb%2FSept%2D2026%2FReact%2DNative%2F00%2DReact%2DNative%2DCourse%2DIntro%2F00%2DReact%2DNative%2DProject%2DRequirements%2Dand%2DTechnical%2DSpecification%2Edocx%3FaccessKey%3D48007700350066003900340041007800590072002B004C007300550048004D003400430035007400590041006D004C0064003200460056004200390055005500360071006F0055006800450066007A005900670042004D0034004700640072006C00340052003500490079007800560031004300590031005900300033003000&wdAccPdf=0&wdEmbedFS=1)
 
## Links 
* Release - [Page](https://github.com/Krisko83/my-books-shelf/releases/tag/v1.0.8)
* Download - [APK](https://github.com/Krisko83/my-books-shelf/releases/download/v1.0.8/app-release-v1.0.8.apk)
* GitRepository - [Page](https://github.com/Krisko83/my-books-shelf)
 
## Installation
Follow this steps to run the project as a developer with Expo Go

### Requirements
* Node.js installed
* Expo go installed on your Android phone 
* Your Android phone and computer should be connected to the same Wi-Fi network.

### Steps
* git clone https://github.com/Krisko83/my-books-shelf
* Navigate to the project directory `cd my-books-shelf`
* Install dependencies `npm install`
* Start the Expo development server `npx expo start`
* Run the application -> Scan the QR code displayed in the terminal using Expo Go on your Android phone.

## Functional Guide

### 1. Project Overview

**Application Name:** 

My BookShelf

**Application Category / Topic:** 

Books personal library 

**Main Purpose (2–4 sentences):**

 The app is for users that want to keep track of the books they read, want to read or already have read. They can search for books that other users are posted on base of name ,author ,genre and also sorted by rating for future books to read.
 
### 2. User Access & Permissions

#### Guest (Not Authenticated)

Describe what an unauthenticated user can access:

- Available screens or actions: 

 User have access only to Welcome screen, Register screen and Login screen.

#### Authenticated User

Describe what a logged-in user can access:

- Main sections / tabs:

  - Home screen 
  - My Library screen
  - Add Book screen. Add and Edit are using the same component
  - Profile screen
  - Edit profile screen
  - Favorites screen 
  - All users books screen 
  - Settings screen  
  - About app screen
  - Details screen  

- Details screens: 

  - Details screen can be access it from every authenticated user. If the user is owner of the book in details appeared edit and delete buttons.

- Create / Edit / Delete actions:

  - Every authenticated user can do Create action in Add book screen

  - In order to edit and delete book the user should be the owner of the book.

### 3. Authentication & Session Handling

#### Authentication Flow

Explain step-by-step:

1. What happens when the app starts

  **For not authenticated users:**
  - Not authenticated user first access welcome menu. 
  - There is two options Get Started that goes to Register screen and sign in if user have a account that goes to Login Screen.
  - After successful registration or login ,user is redirected to the Home screen.

  **For authenticated users:**
  - User is redirected to the Home screen

2. How authentication status is checked

  - The app uses hook useSecureState hook that is attached to AuthContext(AuthProvider) that keeps auth state and on loading checks if there is saved data in Expo SecureStore and changes the state if there is data.

3. What happens on successful login or registration

  - On both using useSecureState hook, auth data is saved in app auth state and Expo SecureStore(locally on the phone)
  - For both user is redirected to Home screen
  - After successful registration the app makes request to the backend and creates empty row in table users and later if user decide he can populate this row with additinal info in profile edit screen.

4. What happens on logout

  - First the app makes logout request to supabase backend, then removes auth data from the app state and Expo SecureStore. I use finally for the removing of auth data witch allows no metter of the result of supabase logout the local data to be removed.That eliminated the posibility after future login collision of stored data access token and supabase authentication system.

#### Session Persistence

- How is the user session stored?

  - User session is stored locally on the phone using Expo SecureStore
  - I use AsyncStorage for use settings like what theme is used and the language of the app

- How is automatic login handled after app restart?

  - On start useSecureState hook checks for saved user data in Expo SecureStore.
  - If there is saved user the hook changes the app auth state and The app redirects user to home screen.
  - During this process splash screen is shown.
  - If no saved data, user is shown Welcome screen.
  

### 4. Navigation Structure

#### Root Navigation Logic

- How is navigation split between authenticated and unauthenticated users?

   - In root navigator app has conditional rendrering of Auth Navigator(Auhtentication flow) and MainNavigator(User flow) on bases if user is authenticated or not.This prevent not authenticated user to access User flow and authenticated user to access Auhtentication flow
   - Auhtentication flow shows welcome, register and login screens
   - User flow shows all other screen that a described in Authenticated User - Main sections / tabs:

#### Main Navigation

Describe the main navigation structure:

- Number and type of main sections (e.g. Tabs)
   - The Main navigator is a Stack navigator. It contains 9 screens in it: MainHome(Points to TabsNavigator), Settings, Details, MainMyBooks, AddEdit, EditProfile, AboutApp, UsersBooks, Favorites.
   - MainHome is entry point of the app and renders nested TabsNavigator(BottomTabNavigator) 
   - TabsNavigator handles the access to the main section of the app like Home, Library, Add book, Find Book(OtherUserBooks) and Profile screen.
   - Main Stack Navigator handles access to additional sections such as edit book ,details, settings, profile editing and favorites.

#### Nested Navigation

- Is there nested navigation (e.g. Stack inside a Tab)?
    - Inside MainNavigator there is a nested TabsNavigator (Bottom Tab Navigator).
    - Inside TabsNavigator, there are 5 nested Stack Navigators: HomeTab, LibraryTab, AddTab, FindBooksTabs and ProfileTab.
    - The reason I initially nested a Stack Navigator for each tab was to have a back button in the top section of the app. Later, I changed the screens to use custom headers with custom buttons, but I kept the original navigation structure.

- What type of screens are included?   
    - HomeTab – Home screen.
    - LibraryTab – Personal library.
    - AddTab – Add and edit books.
    - FindBooksTabs – Find other users books.
    - ProfileTab – User profile and related screens.

### 5. List → Details Flow

#### List / Overview Screen

- What type of data is displayed?

    - Inside the Home screen, there is a preview of the user's 3 most recently added books. If the user has more than 3 books, a button appears that redirects them to My Library.
    - Inside My Library, all books posted by the authenticated user are displayed.
    - Inside Favorites (accessible through the heart icon in the Home header and from the Profile screen), there is a list of the user's favorite books. These can be books posted by the user or by other users.
    - Inside the Other Users' Books screen, there is a list of all books posted by other users. The authenticated user's own books are not displayed there.

- How does the user interact with the list?

    - When the user taps on a book, the app opens its Details screen from each of these sections.
    - Inside My Library, there is an additional swipeable gesture. When the user swipes a book to the left, two buttons appear on the right side, allowing the user to edit or delete the book.


#### Details Screen

- How is navigation triggered?
    - Navigation to the Details screen is handled through the Main Navigator. When user taps on book item in any of the list ,app using navigate() method from @react-navigation triggers main navigator(all screen with lists and details are in one stack navigator and are reacheable of one onother) and app shows details screen

- What data is received via route parameters?
    - The bookId is passed to the Details screen through route parameters and is used to identify which book's details should be displayed.

### 6. Data Source & Backend

#### Backend Type
 
- Real backend (Firebase or equivalent)
    - The data is stored in Supabase backend.
    - The app uses also Supabase authentication and storage for book and users images.

- API Communication

   - The application uses Axios to communicate with the Supabase backend.
   - The app uses interceptors.
   - Request interceptors: Automatically retrieve the stored authentication data, if any, and attach the access token to outgoing requests.
   - Response interceptors: Intercept errors and check error.response.status. If the error is caused by an expired access token, the interceptor gets the refresh_token from the stored auth data and makes a request to the server to refresh the token. After receiving the new tokens, it updates the auth state and saves them locally using Expo SecureStore.

### 7. Data Operations (CRUD)

Describe the implemented data operations:
    - Create: Inside AddBook screen user create a book.
    - Read: The application retrieves and displays book data in the different lists such as Home, My Library, Other user books and favorite.Details also read and displays the data inside details screen.
    - Update: The owner of a book can edit its information from the Details screen.
    - Delete: The owner of a book can delete it from the Details screen.

#### Read (GET)

- Where is data fetched and displayed?
    - The application retrieves and displays book data in different lists, such as Home, My Library, Other Users' Books and Favorites.
    - The Details screen also retrieves and displays the information for the selected book.
    - User data is retrieved and displayed in the Profile and Edit Profile screens.

#### Create (POST)

- How does the user create new data?
    - Inside the Add Book screen, users can create and publish a new book.

#### Update / Delete (Mutation)

- Which operation is implemented (Update and/or Delete)?
    - Both Update and Delete operations are implemented. Users can edit or delete their own books from the Details screen.

- How is the UI updated after the change?
-After edit: 
    - If the user get into edit screen using the swipeable edit button in My Library, after edit the application returns My library screen.
    - If the user open edit screen from details screen, after edit the application displays the Details screen with the updated information of the edited book.

- After deleting: The navigation depends on where the user initiated the deletion:
    - If the user opened the Details screen from My Library and deleted the book there, the application redirects them back to My Library.
    - If the user deletes a book using the swipeable delete button in My Library, the application stays in My library screen.
    - If the user opened the Details screen from the Home screen, the application redirects them to Home after deletion.
    - If the user opened the Details screen from the Favorite screen, the application redirects them to Favorite screen.

### 8. Forms & Validation

#### Forms Used

- List all forms in the application:

    - For all of the form app uses UseForm hook from react-hook-form
    - Inside Register screen
    - Inside Login screen
    - Inside Add Edit screen
    - Inside Edit profile screen
    - Inside My Books screen for the search and sort
    - Inside Other users books screen also for search and sort

#### Validation Rules

Describe at least three validated fields:

- Field name and rules: 
    - Email in register form. 
    
    Rules: required,  pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/,) for validation that the email are in correct format

- Field name and rules:

    - Title in add book form. Rules: required, minLength: 3, maxLength: 20

- Field name with multiple validation rules:

    - Password in register form. Rules: required, minLength: 6, maxLength: 20, pattern(/^(?=.*[A-Z])(?=.*[!@#$%^&*])/) for validation that the password have at least one Upper case and one special character

### 9. Native Device Features

#### Used Native Feature(s)

Select and describe at least one:

- Camera / Image Picker
    - The app uses Image Picker from expo-image-picker.
    - I implemented a custom hook called useImageUrl, which handles selecting an image from the photo library and taking a picture using the phone's camera.
    - When the user chooses to take a photo, the app requests permission to access the phone's camera. If the user denies permission twice, the app displays an alert with an option to open the phone settings, where the user can change the permission. If permission is granted, the camera opens and the user can take a photo.
    - When the user chooses to select a photo from the photo gallery, the photo library opens and the user can select an image. I also implemented a permission request for this feature. However, on my device, permission is granted automatically and no permission alert is displayed. I searched for info and find out that this may be because newer Android versions use the system Photo Picker, which allows users to select photos without granting the app general access to the photo library.

    - There is a custom hook useImageUrl that handles selection of image from the library and taking a photo from the phone camera.
    - When user tap to make a photo ,the app asks for permission to allow access to phone camera. I implemented that if user denies access to the camera twice ,when tap again on the camera to show alert with option to open phone settings and then user to change permission.If access is granted the phone camera opens up and user can take a photo.
    - When user tap to select photo from the photo gallery it opens up and user can select photo. I implemented app to ask for permission but for some reason the permission are granted by default and the app doesn't show alert for allowing permission.
 

#### Usage Description

- Where is it used?
    - It's used in Add book Screen and Profile edit screen

- What functionality does it provide?
    - Inside add book screen ,user can take a photo or select one from the photo gallery and add to book details.
    - Inside Profile edit screen ,user can upload photo form phone camera or photo gallery and upload it to the server.
    - In both cases, uploading a photo is optional. I did not make a photo mandatory when creating a book or editing a user profile.

### 10. Typical User Flow

Describe a normal user journey through the app:
 
1.When the user opens the app for the first time, the Welcome screen is displayed. From there, the user can press the Get Started button to access the Registration screen. After successful registration, the user is redirected to the Home screen.

2.After registration, the user can complete their profile in the Edit Profile screen by adding additional information. This information is optional, so there is no form validation except for the username, which cannot be longer than 15 characters if the user decides to provide one. This limitation exists because the username is displayed in the Home screen header, and a long username would not look good there. If no username is provided, the header displays only "Welcome back, user".

3.The user can then browse books shared by other users to discover interesting titles and find inspiration.

4.After finding some inspiration, the user can add their first book to their personal library, give it a rating, select its reading status, and start keeping track of the books they read.


### 11. Error & Edge Case Handling

Describe how the app handles:
    
- Authentication errors
    - If the user enters incorrect login credentials, the app displays an error message.
    - If registration or login fails because of a server or authentication error, the user is informed that the operation was unsuccessful. 
    - If saving or loading authentication data from SecureStore fails, the app displays an appropriate error message.

- Network or data errors
    - If a request to the server fails, the app handles the error and informs the user instead of leaving the operation without feedback.
    - Errors during data operations, such as creating, editing, or deleting a book, are handled so the user knows when an operation has failed.
    - Loading indicators are displayed while data is being retrieved from the server.    

- Empty or missing data states
    - If there are no books to display in My Library, Favorites, Other Users' Books, or the Home screen, the app displays a message indicating that the list is empty.
    - If the user has not uploaded a profile picture, the Profile screen displays a default avatar.
    - If a book has no cover image, an empty placeholder box is displayed in the book details.
    - Optional info in profile edit screen does not have to be provided, the app handles this by getting from the server empty strings rather then getting undefined from the server. That's why on registration app creates empty row populated with empty string in user table in supabase backend.    

- The app uses react-native-toastify to display error and success notifications to the user. 