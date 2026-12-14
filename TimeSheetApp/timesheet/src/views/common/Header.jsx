import * as React from "react";
import { styled, alpha } from "@mui/material/styles";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import InputBase from "@mui/material/InputBase";
import MenuIcon from "@mui/icons-material/Menu";
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import SearchIcon from "@mui/icons-material/Search";
import {
  Autocomplete,
  Avatar,
  Chip,
  Divider,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Popper,
  Stack,
  TextField,
  Tooltip,
} from "@mui/material";
import logo from "../../img/jma-logo.svg";
import logo_dev from "../../img/JMA-logo-REV-DEV.svg";
import logo_QA from "../../img/JMA-logo-REV-QAS.svg";
import LogoutIcon from '@mui/icons-material/Logout';
import AddIcon from "@mui/icons-material/Add";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
// import { resetForm } from "../../store/slice/CreateFormSlice";
import MuiDrawer from "components/MuiDrawer";
import CloseIcon from "@mui/icons-material/Close";
import { useParams } from "react-router-dom";
import dayjs from "dayjs";
import { setDateRange, setTokenExp } from "store/slice/HomeSlice";
import {
  useGetReporteeListQuery,
  useGetUserDataQuery,
  useLazyGetPendingApprovalCountQuery,
} from "api/timesheetApi";
import { getCurrentEnvirnment } from "utils/AppUtil";
import SessionExpiredDialog from "components/SessionExpiredDialog";

const Search = styled("div")(({ theme }) => ({
  position: "relative",
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.white, 0.15),
  "&:hover": {
    backgroundColor: alpha(theme.palette.common.white, 0.25),
  },
  marginLeft: 0,
  width: "100%",
  [theme.breakpoints.up("sm")]: {
    marginLeft: theme.spacing(1),
    width: "auto",
  },
}));

const IconBox = styled(Box)({
  display: "flex",
  justifyContent: "flex-end",
});

const StyledBox = styled(Box)({
  // marginTop: "10px",
  padding: "20px",
});

const ApprovalStyledBox = styled(Stack)({
  display: "flex",
  justifyContent: "start",
  alignItems: "center",
  color: "#FFFFFF",
  cursor: "pointer",
  marginBottom: "0.5rem",
  marginTop: "0.5rem",
});

const AllStyledBox = styled(Box)({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  color: "#FFFFFF",
  cursor: "pointer",
});

const HeadingTypography = styled(Typography)({
  flexGrow: 1,
  fontSize: "16px",
  fontWeight: "800",
  mt: 1,
});
const ApprovalsTypography = styled(Typography)({
  fontWeight: "500",
  fontSize: "22px",
  color: "#FFFFFF",
});

const AllTypography = styled(Typography)({
  fontWeight: "500",
  fontSize: "22px",
  color: "#FFFFFF",
});

const StyledTypography = styled(Typography)({
  fontWeight: "500",
  fontSize: "16px",
  color: "#BDBDBD",
  marginBottom: "10px",
});

const StyledDivider = styled(Divider)({
  // mr: 1,
  borderColor: "white",
  height: "30px",
  mt: 10,
});
const StyledDrawerDivider = styled(Divider)({
  mr: 1,
  mb: 2,
  borderColor: "white",
  height: "1px",
});

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  position: "sticky",
  // top: "1px",
  zIndex: theme.zIndex.appBar,
  background: "#0a2240",
  // height: "50px",
  justifyContent: "center",
  // px: { xs: 1, sm: 2 },
}));

const StyledChip = styled(Chip)(({ theme }) => ({
  backgroundColor: "#ED6A15",
  color: "#fff",
  marginLeft: "0.4rem",
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: "inherit",
  width: "100%",
  "& .MuiInputBase-input": {
    padding: theme.spacing(1, 1, 1, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create("width"),
    [theme.breakpoints.up("sm")]: {
      width: "12ch",
      "&:focus": {
        width: "20ch",
      },
    },
  },
}));

const TextTypography = styled(Typography)({
  fontWeight: "500",
  fontSize: "16px",
  color: "#BDBDBD",
  paddingLeft: "15px",
});

export default function Header() {
  const [searchValue, setSearchValue] = React.useState("");
  const [anchorElNav, setAnchorElNav] = React.useState(null);
  const [anchorElUser, setAnchorElUser] = React.useState(null);
  const [dataTable, setDataTable] = React.useState([]);
  const [details, setDetails] = React.useState([]);
  const [drawer, setDrawer] = React.useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const params = useParams();
  const [isManager, setIsManager] = React.useState(false);
  const { data: userData, isFetching: isLoadingUserData, isError: isUserDataerror, error: userDataError } = useGetUserDataQuery();
  const [employeeDatas, setEmployeeDatas] = React.useState(""); // Initialize state as an empty array
  const [logoFile, setLogoFile] = React.useState(logo);
  const [envName, setEnv] = React.useState("PROD");
  const [sessionExp, setSessionExp] = React.useState(false);

  const tokenExp = useSelector((state) => state.home.tokenExp);

  React.useEffect(() => {
    const env = getCurrentEnvirnment();
    setEnv(env);
    if (env === "DEV") {
      setLogoFile(logo_dev);
    } else if (env === "QA") {
      setLogoFile(logo_QA);
    } else {
      setLogoFile(logo);
    }
  }, [])

  React.useEffect(() => {
    if (tokenExp == true) {      
      dispatch(setTokenExp(false));
      setSessionExp(true);
    }
  }, [tokenExp])

  const {
    data: reporteeData,
    isSuccess: reporteeDataIsSuccess,
    isFetching: reporteeDataLoading,
    error: reporteeDataIsError,
  } = useGetReporteeListQuery();

  const [
    getPendingApprovalCount,
    { data: pendingApprovalCount, isFetching: approvalCountFetching },
  ] = useLazyGetPendingApprovalCountQuery();

  // React.useEffect(() => {

  // }, [userData]); // Runs when userData changes

  React.useEffect(() => {
    if (userData?.results) {
      const employees = userData?.results?.[0].EmployeeName?.FormattedName;
      setEmployeeDatas(employees);
    }

    // reload only once, otherwise a failing service keeps reloading the page
    if (isUserDataerror && !sessionStorage.getItem("userDataReloaded")) {
      sessionStorage.setItem("userDataReloaded", "true");
      window.location.reload(true);
    } else if (userData) {
      sessionStorage.removeItem("userDataReloaded");
    }
  }, [isLoadingUserData]);

  React.useEffect(() => {
    if (reporteeDataIsSuccess) {
      if (reporteeData?.results?.length > 0) {
        setIsManager(true);
        getPendingApprovalCount();
      } else {
        setIsManager(false);
      }
    }

    if (reporteeDataIsError) {
      setIsManager(false);
    }
  }, [reporteeDataLoading]);

  const settings = ["Logout"];
  settings.unshift(...employeeDatas);

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };
  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };
  const handleDrawer = () => {
    setDrawer(true);
  };

  const handleClose = () => {
    setDrawer(false);
  };

  const handleCurrentWeekClick = () => {
    const startOfCurrentWeek = dayjs().startOf("week").add(1, "day");
    const endOfCurrentWeek = dayjs().endOf("week").add(1, "day");
    const formattedDateRange = `${startOfCurrentWeek.format("DD MMM YYYY")} - ${endOfCurrentWeek.format("DD MMM YYYY")}`;
    dispatch(setDateRange(formattedDateRange));
    navigate("/");
    handleClose();
  };

  const handleMenuItemClick = (setting) => {
    if (setting === "Logout") {
      // handleLogout(); // Perform logout action
    }
    handleCloseUserMenu();
  };

  const handleLogout = () => {
    window.location.href = "my/logout";
  };
  return (
    <StyledAppBar>
      <Toolbar>
        <img
          src={logoFile}
          alt="Logo"
          loading="lazy"
          onClick={() => navigate("/home")}
          style={{
            cursor: "pointer",
            marginRight: "10px",
            marginBottom: "10px",
            width: envName !== "PROD" ? "7rem" : "4rem",
          }}
        />

        <StyledDivider
          orientation="vertical"
          variant="middle"
          flexItem
          sx={{
            display: { sm: "block" },
            marginX: "12px",
            marginY: "20px",
          }}
        />

        <HeadingTypography
          variant="h6"
          component="div"
          sx={{
            display: { sm: "block" },
            marginLeft: "10px",
          }}
        >
          Malamute
        </HeadingTypography>

        <IconButton
          aria-label="delete"
          sx={{ color: "white", marginRight: "1rem" }}
          onClick={() => handleDrawer()}
        >
          <MenuIcon fontSize="large" />
        </IconButton>

        <Tooltip title={employeeDatas}>
          <IconButton
            size="small"
            onClick={handleOpenUserMenu}
            sx={{
              width: { xs: "25px", sm: "30px" },
              height: { xs: "25px", sm: "30px" },
            }}
          >
            <Avatar>{employeeDatas.substring(0, 1)}</Avatar>
          </IconButton>
        </Tooltip>
        <Menu
          sx={{ mt: "35px" }}
          id="menu-appbar"
          anchorEl={anchorElUser}
          anchorOrigin={{
            vertical: "top",
            horizontal: "right",
          }}
          keepMounted
          transformOrigin={{
            vertical: "top",
            horizontal: "right",
          }}
          open={Boolean(anchorElUser)}
          onClose={handleCloseUserMenu}
        >
          <MenuItem><Typography fontWeight={700}>Welcome, {employeeDatas}</Typography></MenuItem>
          <MenuItem onClick={() => window.open("https://www.jmaemployees.com/Interact/Pages/Content/Document.aspx?id=4787", "_blank")}>
            <ListItemIcon>
              <HelpOutlineIcon color="#333" fontSize="small" />
            </ListItemIcon>
            <ListItemText color="#333">Help</ListItemText>
          </MenuItem>
          <MenuItem onClick={handleLogout}>
            <ListItemIcon>
              <LogoutIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Logout</ListItemText>
          </MenuItem>
        </Menu>

        <MuiDrawer
          open={drawer}
          handleClose={handleClose}
          resizable={true}
        // minWidth={"720px"}
        >
          <IconBox>
            <CloseIcon
              sx={{
                cursor: "pointer",
                marginRight: "10px",
                color: "#FFFF",
                marginTop: "10px",
              }}
              onClick={() => setDrawer(false)}
            />
          </IconBox>

          <Box sx={{ padding: "20px" }}>
            <StyledTypography>MY TIMESHEETS</StyledTypography>
            <ApprovalStyledBox
              direction={"row"}
              onClick={handleCurrentWeekClick}
            >
              <ApprovalsTypography>Current Week</ApprovalsTypography>
            </ApprovalStyledBox>
            <AllStyledBox
              onClick={() => {
                navigate("/AllTimesheet/false");
                handleClose();
              }}
            >
              <ApprovalsTypography>All</ApprovalsTypography>
            </AllStyledBox>
          </Box>

          {isManager == true ? (
            <>
              <StyledDrawerDivider orientation="horizontal" variant="middle" />
              <StyledBox>
                <StyledTypography>MY TEAM'S TIMESHEETS</StyledTypography>
                <ApprovalStyledBox
                  direction={"row"}
                  onClick={() => {
                    navigate("/pendingApprovals");
                    handleClose();
                  }}
                >
                  <ApprovalsTypography>Pending Approvals</ApprovalsTypography>
                  <StyledChip
                    label={pendingApprovalCount || '0'}
                    variant="filled"
                    sx={{}}
                  />
                </ApprovalStyledBox>
                <AllStyledBox
                  onClick={() => {
                    navigate("/AllTimesheet/true");
                    handleClose();
                  }}
                >
                  <AllTypography>All</AllTypography>
                </AllStyledBox>
              </StyledBox>
            </>
          ) : null}
        </MuiDrawer>
      </Toolbar>
      <SessionExpiredDialog  open={sessionExp} onClose={() => setSessionExp(false)} handleLogout={handleLogout} />
    </StyledAppBar>
  );
}
